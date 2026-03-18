import { useState } from 'react';
import BottomNav from '@/components/BottomNav';
import Dashboard from '@/components/Dashboard';
import ChatAssistant from '@/components/ChatAssistant';
import BatchLedger from '@/components/BatchLedger';
import InventoryView from '@/components/InventoryView';
import BatchManager from '@/components/BatchManager';
import { useBatches } from '@/hooks/useBatches';
import { useAuth } from '@/hooks/useAuth';
import { LogOut, Loader2 } from 'lucide-react';
import logo from '@/assets/logo.jpg';

type Tab = 'chat' | 'dashboard' | 'ledger' | 'inventory';

export default function Index() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const { user, signOut } = useAuth();
  const batchData = useBatches();
  const { batches, activeBatch, activeBatchId, loading, setActiveBatchId, fetchBatches } = batchData;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 overflow-hidden">
        {tab === 'dashboard' && (
          <div className="h-full overflow-y-auto">
            <div className="px-4 pt-3 pb-24 space-y-4 max-w-lg mx-auto">
              {/* Header */}
              <div className="flex items-center gap-3 animate-fade-in">
                <img src={logo} alt="HerdLedger" className="w-10 h-10 rounded-xl shadow-sm" />
                <div className="flex-1">
                  <h1 className="text-lg font-display font-bold tracking-tight">HerdLedger</h1>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {user?.user_metadata?.full_name || user?.email}
                  </p>
                </div>
                <button
                  onClick={signOut}
                  className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  title="Sign out"
                >
                  <LogOut size={18} />
                </button>
              </div>

              {/* Batch Manager */}
              <BatchManager
                batches={batches}
                activeBatchId={activeBatchId}
                onSelectBatch={setActiveBatchId}
                onRefresh={fetchBatches}
              />

              {/* Dashboard for active batch */}
              {activeBatch && <Dashboard batch={activeBatch} />}
            </div>
          </div>
        )}
        {tab === 'chat' && (
          <div className="h-[calc(100vh-3.5rem)]">
            <ChatAssistant batchData={batchData} />
          </div>
        )}
        {tab === 'ledger' && (
          <div className="h-full overflow-y-auto">
            <BatchLedger batch={activeBatch} />
          </div>
        )}
        {tab === 'inventory' && (
          <div className="h-full overflow-y-auto">
            <InventoryView batch={activeBatch} />
          </div>
        )}
      </div>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
