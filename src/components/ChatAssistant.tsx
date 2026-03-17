import { useState, useRef, useEffect } from 'react';
import { useFarmStore } from '@/store/farmStore';
import { Send, Wheat, Skull, Receipt, Pill } from 'lucide-react';
import type { ChatMessage } from '@/types/farm';

const QUICK_CHIPS = [
  { label: 'Log Feed', icon: Wheat, action: 'feed_usage' as const },
  { label: 'Log Death', icon: Skull, action: 'mortality' as const },
  { label: 'Add Expense', icon: Receipt, action: 'expense' as const },
  { label: 'Medication', icon: Pill, action: 'medication' as const },
];

export default function ChatAssistant() {
  const { chatMessages, addChatMessage, getActiveBatch, useFeed, addMortality, addExpense } = useFarmStore();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [chatMessages.length]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const batch = getActiveBatch();
    if (!batch) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    setInput('');

    // Parse message
    setTimeout(() => {
      const reply = parseAndRespond(text.trim(), batch.id);
      addChatMessage(reply);
    }, 400);
  };

  const parseAndRespond = (text: string, batchId: string): ChatMessage => {
    const lower = text.toLowerCase();
    const batch = getActiveBatch()!;

    // Feed usage: "used 2 bags of feed" or "2 bags feed"
    const feedUsageMatch = lower.match(/(?:used?\s+)?(\d+)\s*bags?\s*(?:of\s*)?feed/);
    if (feedUsageMatch) {
      const bags = parseInt(feedUsageMatch[1]);
      const remaining = batch.feedInventory.totalBags - batch.feedInventory.usedBags - bags;
      useFeed(batchId, bags);
      return makeReply(`✅ Logged **${bags} bag${bags > 1 ? 's' : ''}** of feed used for ${batch.name}.\n\nRemaining inventory: **${Math.max(0, remaining)} bags**`);
    }

    // Feed purchase: "bought 10 bags of feed for 130000" or "bought 10 bags feed ₦130,000"
    const feedBuyMatch = lower.match(/(?:bought?|purchased?)\s+(\d+)\s*bags?\s*(?:of\s*)?feed\s*(?:for\s*)?[₦n]?\s*([\d,]+)/);
    if (feedBuyMatch) {
      const bags = parseInt(feedBuyMatch[1]);
      const cost = parseInt(feedBuyMatch[2].replace(/,/g, ''));
      const { purchaseFeed } = useFarmStore.getState();
      purchaseFeed(batchId, bags, cost);
      return makeReply(`✅ Purchased **${bags} bags** of feed for **₦${cost.toLocaleString()}**.\n\nNew inventory: **${batch.feedInventory.totalBags - batch.feedInventory.usedBags + bags} bags**`);
    }

    // Mortality: "3 birds died" or "lost 2 birds"
    const mortalityMatch = lower.match(/(\d+)\s*(?:birds?|chicken|animals?)\s*(?:died|dead|lost|death)/i)
      || lower.match(/(?:lost|died|death)\s*(\d+)\s*(?:birds?|chicken|animals?)?/i);
    if (mortalityMatch) {
      const count = parseInt(mortalityMatch[1]);
      addMortality(batchId, {
        id: `m-${Date.now()}`,
        count,
        date: new Date().toISOString().split('T')[0],
      });
      const newCount = batch.currentCount - count;
      const rate = ((batch.initialCount - newCount) / batch.initialCount * 100).toFixed(1);
      let reply = `😔 Logged **${count}** death${count > 1 ? 's' : ''}.\n\nBirds alive: **${newCount}**\nMortality rate: **${rate}%**`;
      if (parseFloat(rate) > 5) {
        reply += '\n\n⚠️ **Warning:** Mortality rate is above normal levels.\n\nSuggested actions:\n• Check water quality\n• Check ventilation\n• Consult a veterinarian';
      }
      return makeReply(reply);
    }

    // Generic expense: "spent 5000 on transport"
    const expenseMatch = lower.match(/(?:spent?|paid|bought?)\s*[₦n]?\s*([\d,]+)\s*(?:on|for)\s+(.+)/);
    if (expenseMatch) {
      const amount = parseInt(expenseMatch[1].replace(/,/g, ''));
      const desc = expenseMatch[2].trim();
      addExpense(batchId, {
        id: `e-${Date.now()}`,
        category: 'other',
        description: desc.charAt(0).toUpperCase() + desc.slice(1),
        amount,
        date: new Date().toISOString().split('T')[0],
      });
      return makeReply(`✅ Logged expense: **${desc}** — **₦${amount.toLocaleString()}**\n\nThis has been added to your ${batch.name} ledger.`);
    }

    // Default
    return makeReply("I didn't quite catch that. Try something like:\n\n• \"Used 2 bags of feed\"\n• \"3 birds died today\"\n• \"Bought 10 bags feed for ₦130,000\"\n• \"Spent ₦5,000 on transport\"\n\nOr tap one of the quick-log buttons below.");
  };

  const makeReply = (content: string): ChatMessage => ({
    id: `a-${Date.now()}`,
    role: 'assistant',
    content,
    timestamp: new Date().toISOString(),
  });

  const handleChip = (action: string) => {
    const prompts: Record<string, string> = {
      feed_usage: 'Used 2 bags of feed',
      mortality: '1 bird died today',
      expense: 'Spent ₦5,000 on transport',
      medication: 'Spent ₦8,000 on medication',
    };
    setInput(prompts[action] || '');
  };

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pt-4 pb-2 space-y-3">
        {chatMessages.map(msg => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
      </div>

      {/* Quick Chips */}
      <div className="px-4 pb-2 flex gap-2 overflow-x-auto">
        {QUICK_CHIPS.map(chip => (
          <button
            key={chip.action}
            onClick={() => handleChip(chip.action)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-border bg-card text-sm font-medium text-foreground whitespace-nowrap
              active:scale-[0.97] transition-transform duration-200"
          >
            <chip.icon size={14} className="text-primary" />
            {chip.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-4 pb-4 safe-bottom">
        <div className="flex gap-2 items-end">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
            placeholder="Type your farm activity..."
            className="flex-1 rounded-full border border-border bg-card px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 touch-target"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim()}
            className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground disabled:opacity-40
              active:scale-[0.97] transition-transform duration-200"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap
          ${isUser
            ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-sm'
            : 'bg-muted text-foreground rounded-2xl rounded-bl-sm'
          }`}
      >
        {renderMarkdown(message.content)}
      </div>
    </div>
  );
}

function renderMarkdown(text: string) {
  // Simple bold parsing
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}
