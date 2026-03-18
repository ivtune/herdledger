import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { Database } from '@/integrations/supabase/types';

type Batch = Database['public']['Tables']['batches']['Row'];
type Expense = Database['public']['Tables']['expenses']['Row'];
type MortalityRecord = Database['public']['Tables']['mortality_records']['Row'];

export interface BatchWithDetails extends Batch {
  expenses: Expense[];
  mortality: MortalityRecord[];
}

export function useBatches() {
  const { user } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [activeBatch, setActiveBatch] = useState<BatchWithDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBatches = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('batches')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    const list = data ?? [];
    setBatches(list);
    if (!activeBatchId && list.length > 0) {
      setActiveBatchId(list[0].id);
    }
    setLoading(false);
  }, [user, activeBatchId]);

  const fetchActiveBatch = useCallback(async () => {
    if (!activeBatchId || !user) { setActiveBatch(null); return; }

    const [batchRes, expRes, mortRes] = await Promise.all([
      supabase.from('batches').select('*').eq('id', activeBatchId).single(),
      supabase.from('expenses').select('*').eq('batch_id', activeBatchId).order('date', { ascending: true }),
      supabase.from('mortality_records').select('*').eq('batch_id', activeBatchId).order('date', { ascending: true }),
    ]);

    if (batchRes.data) {
      setActiveBatch({
        ...batchRes.data,
        expenses: expRes.data ?? [],
        mortality: mortRes.data ?? [],
      });
    }
  }, [activeBatchId, user]);

  useEffect(() => { fetchBatches(); }, [fetchBatches]);
  useEffect(() => { fetchActiveBatch(); }, [fetchActiveBatch]);

  const addExpense = async (expense: Omit<Database['public']['Tables']['expenses']['Insert'], 'user_id'>) => {
    if (!user) return;
    await supabase.from('expenses').insert({ ...expense, user_id: user.id });
    fetchActiveBatch();
  };

  const addMortality = async (record: Omit<Database['public']['Tables']['mortality_records']['Insert'], 'user_id'>) => {
    if (!user || !activeBatchId) return;
    await supabase.from('mortality_records').insert({ ...record, user_id: user.id });
    // Update current_count on batch
    const batch = batches.find(b => b.id === activeBatchId);
    if (batch) {
      await supabase.from('batches').update({
        current_count: batch.current_count - record.count,
      }).eq('id', activeBatchId);
    }
    fetchBatches();
    fetchActiveBatch();
  };

  const useFeed = async (bags: number) => {
    if (!user || !activeBatch) return;
    const costPerBag = activeBatch.feed_cost_per_bag;
    await supabase.from('expenses').insert({
      batch_id: activeBatch.id,
      user_id: user.id,
      category: 'feed',
      description: `Feed used (${bags} bag${bags > 1 ? 's' : ''})`,
      amount: bags * costPerBag,
      quantity: bags,
      unit: 'bags',
    });
    await supabase.from('batches').update({
      feed_used_bags: activeBatch.feed_used_bags + bags,
    }).eq('id', activeBatch.id);
    fetchBatches();
    fetchActiveBatch();
  };

  const purchaseFeed = async (bags: number, totalCost: number) => {
    if (!user || !activeBatch) return;
    await supabase.from('expenses').insert({
      batch_id: activeBatch.id,
      user_id: user.id,
      category: 'feed',
      description: `Feed purchased (${bags} bags)`,
      amount: totalCost,
      quantity: bags,
      unit: 'bags',
    });
    await supabase.from('batches').update({
      feed_total_bags: activeBatch.feed_total_bags + bags,
      feed_cost_per_bag: totalCost / bags,
    }).eq('id', activeBatch.id);
    fetchBatches();
    fetchActiveBatch();
  };

  return {
    batches,
    activeBatchId,
    activeBatch,
    loading,
    setActiveBatchId,
    fetchBatches,
    fetchActiveBatch,
    addExpense,
    addMortality,
    useFeed,
    purchaseFeed,
  };
}
