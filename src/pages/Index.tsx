import { useState } from 'react';
import BottomNav from '@/components/BottomNav';
import Dashboard from '@/components/Dashboard';
import ChatAssistant from '@/components/ChatAssistant';
import BatchLedger from '@/components/BatchLedger';
import InventoryView from '@/components/InventoryView';

type Tab = 'chat' | 'dashboard' | 'ledger' | 'inventory';

export default function Index() {
  const [tab, setTab] = useState<Tab>('dashboard');

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 overflow-hidden">
        {tab === 'dashboard' && (
          <div className="h-full overflow-y-auto"><Dashboard /></div>
        )}
        {tab === 'chat' && (
          <div className="h-[calc(100vh-3.5rem)]"><ChatAssistant /></div>
        )}
        {tab === 'ledger' && (
          <div className="h-full overflow-y-auto"><BatchLedger /></div>
        )}
        {tab === 'inventory' && (
          <div className="h-full overflow-y-auto"><InventoryView /></div>
        )}
      </div>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
