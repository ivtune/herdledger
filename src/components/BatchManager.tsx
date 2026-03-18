import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { LIVESTOCK_OPTIONS, LIVESTOCK_PRESETS, getDaysToMaturity } from '@/lib/livestock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit2, Clock, ChevronRight, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type Batch = Database['public']['Tables']['batches']['Row'];

interface Props {
  batches: Batch[];
  activeBatchId: string | null;
  onSelectBatch: (id: string) => void;
  onRefresh: () => void;
}

const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

export default function BatchManager({ batches, activeBatchId, onSelectBatch, onRefresh }: Props) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    animalType: '',
    customAnimalType: '',
    initialCount: '',
    targetDays: '',
    marketPrice: '',
    startDate: new Date().toISOString().split('T')[0],
  });

  const isCustom = form.animalType === 'custom';
  const preset = !isCustom && form.animalType ? LIVESTOCK_PRESETS[form.animalType] : null;

  const handleAnimalTypeChange = (val: string) => {
    const p = LIVESTOCK_PRESETS[val];
    setForm(f => ({
      ...f,
      animalType: val,
      targetDays: p ? String(p.defaultTargetDays) : f.targetDays,
      marketPrice: p ? String(p.suggestedMarketPrice) : f.marketPrice,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    const animalType = isCustom ? form.customAnimalType : (preset?.label ?? form.animalType);
    const count = parseInt(form.initialCount);
    const targetDays = parseInt(form.targetDays);
    const marketPrice = parseFloat(form.marketPrice);

    const { error } = await supabase.from('batches').insert({
      user_id: user.id,
      name: form.name || `${animalType} – ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
      animal_type: animalType,
      start_date: form.startDate,
      target_days: targetDays,
      initial_count: count,
      current_count: count,
      market_price_per_animal: marketPrice,
    });

    if (error) {
      toast.error('Failed to create batch');
    } else {
      toast.success('Batch created! 🎉');
      setOpen(false);
      setForm({ name: '', animalType: '', customAnimalType: '', initialCount: '', targetDays: '', marketPrice: '', startDate: new Date().toISOString().split('T')[0] });
      onRefresh();
    }
    setLoading(false);
  };

  const handleDelete = async (batchId: string, batchName: string) => {
    if (!confirm(`Delete batch "${batchName}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('batches').delete().eq('id', batchId);
    if (error) {
      toast.error('Failed to delete batch');
    } else {
      toast.success('Batch deleted');
      onRefresh();
    }
  };

  return (
    <div className="space-y-3">
      {/* Batch List */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground">
          Your Batches
        </h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-8 gap-1.5 text-xs gradient-primary text-primary-foreground">
              <Plus size={14} /> New Batch
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm mx-4">
            <DialogHeader>
              <DialogTitle className="font-display">Create New Batch</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Livestock Type</Label>
                <Select value={form.animalType} onValueChange={handleAnimalTypeChange}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select livestock..." />
                  </SelectTrigger>
                  <SelectContent>
                    {LIVESTOCK_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                    <SelectItem value="custom">✏️ Custom entry...</SelectItem>
                  </SelectContent>
                </Select>
                {isCustom && (
                  <Input
                    placeholder="e.g. Ducks, Rabbits, Snails..."
                    value={form.customAnimalType}
                    onChange={e => setForm(f => ({ ...f, customAnimalType: e.target.value }))}
                    className="h-11"
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Batch Name (optional)</Label>
                <Input
                  placeholder={preset ? `${preset.label} – ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}` : 'My Batch'}
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="h-11"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Number of Animals</Label>
                  <Input
                    type="number"
                    placeholder="1000"
                    value={form.initialCount}
                    onChange={e => setForm(f => ({ ...f, initialCount: e.target.value }))}
                    className="h-11"
                    required
                    min={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Start Date</Label>
                  <Input
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                    className="h-11"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                    Days to Maturity
                    {preset && <span className="text-primary ml-1">(suggested)</span>}
                  </Label>
                  <Input
                    type="number"
                    placeholder="42"
                    value={form.targetDays}
                    onChange={e => setForm(f => ({ ...f, targetDays: e.target.value }))}
                    className="h-11"
                    required
                    min={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                    Market Price ₦
                    {preset && <span className="text-primary ml-1">(suggested)</span>}
                  </Label>
                  <Input
                    type="number"
                    placeholder="1650"
                    value={form.marketPrice}
                    onChange={e => setForm(f => ({ ...f, marketPrice: e.target.value }))}
                    className="h-11"
                    required
                    min={0}
                  />
                </div>
              </div>

              {preset && (
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 text-xs text-muted-foreground">
                  💡 Suggested: <strong>{preset.defaultTargetDays} days</strong> to maturity, market price <strong>{fmt(preset.suggestedMarketPrice)}</strong> per {preset.unit}. You can edit these values.
                </div>
              )}

              <Button type="submit" className="w-full h-11 gradient-primary text-primary-foreground font-semibold" disabled={loading}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : 'Create Batch'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {batches.length === 0 ? (
        <div className="card-glass p-8 text-center space-y-2">
          <p className="text-muted-foreground text-sm">No batches yet. Create your first batch to get started!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {batches.map(batch => {
            const isActive = batch.id === activeBatchId;
            const daysLeft = getDaysToMaturity(batch.start_date, batch.target_days);
            const elapsed = Math.floor((new Date().getTime() - new Date(batch.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1;
            const progress = Math.min(100, (elapsed / batch.target_days) * 100);

            return (
              <button
                key={batch.id}
                onClick={() => onSelectBatch(batch.id)}
                className={`w-full text-left card-glass p-3.5 transition-all duration-200 ${
                  isActive ? 'border-primary/40 bg-primary/5 ring-1 ring-primary/20' : 'hover:border-primary/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-sm truncate">{batch.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{batch.animal_type}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock size={12} />
                      <span className="font-data">{daysLeft > 0 ? `${daysLeft}d left` : 'Mature'}</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(batch.id, batch.name); }}
                      className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full gradient-primary transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-data text-muted-foreground">{batch.current_count} alive</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
