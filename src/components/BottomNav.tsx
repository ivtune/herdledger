import { MessageSquare, LayoutDashboard, BookOpen, Package } from 'lucide-react';

type Tab = 'chat' | 'dashboard' | 'ledger' | 'inventory';

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'chat', label: 'Log', icon: MessageSquare },
  { id: 'ledger', label: 'Ledger', icon: BookOpen },
  { id: 'inventory', label: 'Stock', icon: Package },
];

export default function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border/60 safe-bottom">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`flex flex-col items-center justify-center gap-1 touch-target flex-1 transition-all duration-200 relative
                ${isActive ? 'text-primary' : 'text-muted-foreground'}`}
            >
              {isActive && (
                <div className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />
              )}
              <div className={`p-1.5 rounded-xl transition-colors duration-200 ${
                isActive ? 'bg-primary/10' : ''
              }`}>
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className={`text-[10px] font-medium uppercase tracking-widest ${
                isActive ? 'font-semibold' : ''
              }`}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
