import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Wheat, Skull, Receipt, Pill, Bot } from 'lucide-react';
import logo from '@/assets/logo.jpg';
import type { useBatches } from '@/hooks/useBatches';
import {
  OnboardingState,
  getInitialOnboardingState,
  getCurrentStep,
  isOnboardingComplete,
  formatOnboardingSummary,
  ONBOARDING_STEPS,
} from '@/lib/onboardingFlow';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const QUICK_CHIPS = [
  { label: 'Log Feed', icon: Wheat, action: 'feed_usage' as const },
  { label: 'Log Death', icon: Skull, action: 'mortality' as const },
  { label: 'Add Expense', icon: Receipt, action: 'expense' as const },
  { label: 'Medication', icon: Pill, action: 'medication' as const },
];

interface Props {
  batchData: ReturnType<typeof useBatches>;
}

export default function ChatAssistant({ batchData }: Props) {
  const { activeBatch, addExpense, addMortality, useFeed, purchaseFeed, fetchActiveBatch, fetchBatches } = batchData;
  const [onboarding, setOnboarding] = useState<OnboardingState | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevBatchIdRef = useRef<string | null>(null);

  // Detect new batch or batch with no expenses → start onboarding
  useEffect(() => {
    if (!activeBatch) {
      setChatMessages([makeReply("Good morning 👋\nWelcome to **HerdLedger**!\n\nCreate a batch first to start logging.")]);
      setOnboarding(null);
      prevBatchIdRef.current = null;
      return;
    }

    // Only trigger when batch changes
    if (prevBatchIdRef.current === activeBatch.id) return;
    prevBatchIdRef.current = activeBatch.id;

    const hasExpenses = activeBatch.expenses.length > 0;

    if (!hasExpenses) {
      // New batch – start onboarding
      const state = getInitialOnboardingState(activeBatch.id);
      setOnboarding(state);
      const step = ONBOARDING_STEPS[0];
      setChatMessages([
        makeReply(
          `🎉 Great! Your batch **${activeBatch.name}** is ready!\n\nLet's log your startup costs so I can track your profitability accurately.\n\nI'll walk you through each cost — just type the amount or **0** to skip.\n\n━━━━━━━━━━━━━━━`
        ),
        makeReply(step.question),
      ]);
    } else {
      // Existing batch with expenses – normal mode
      setOnboarding(null);
      setChatMessages([
        makeReply(
          `Welcome back 👋\n\nYour batch **${activeBatch.name}** is active.\n\n**${activeBatch.current_count} animals alive**\n\nWhat would you like to log today?`
        ),
      ]);
    }
  }, [activeBatch?.id, activeBatch?.expenses.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [chatMessages.length]);

  const addMsg = (msg: ChatMessage) => setChatMessages(prev => [...prev, msg]);

  const sendMessage = (text: string) => {
    if (!text.trim() || !activeBatch) return;
    addMsg({ id: `u-${Date.now()}`, role: 'user', content: text.trim(), timestamp: new Date().toISOString() });
    setInput('');

    setTimeout(() => {
      if (onboarding?.isActive) {
        handleOnboardingAnswer(text.trim());
      } else {
        const reply = parseAndRespond(text.trim());
        addMsg(reply);
      }
    }, 300);
  };

  const handleOnboardingAnswer = async (text: string) => {
    if (!onboarding || !activeBatch) return;

    const step = getCurrentStep(onboarding);
    if (!step) return;

    // Parse numeric value
    const cleaned = text.replace(/[₦,\s]/g, '');
    const value = parseInt(cleaned);

    if (isNaN(value) || value < 0) {
      addMsg(makeReply("Please enter a valid number (or **0** to skip)."));
      return;
    }

    const newAnswers = { ...onboarding.answers, [step.id]: value };
    let newFeedBags = onboarding.feedBags;

    // Save to database
    if (value > 0) {
      if (step.id === 'feed_bags') {
        newFeedBags = value;
        // Don't log expense for bag count, wait for feed_cost
      } else if (step.id === 'feed_cost' && newFeedBags && newFeedBags > 0) {
        await purchaseFeed(newFeedBags, value);
      } else if (step.id === 'livestock_cost') {
        await addExpense({
          batch_id: activeBatch.id,
          category: 'chicks',
          description: `Initial livestock purchase (${activeBatch.initial_count} ${activeBatch.animal_type})`,
          amount: value,
          quantity: activeBatch.initial_count,
          date: activeBatch.start_date,
        });
      } else {
        const descMap: Record<string, string> = {
          medication: 'Medication & vitamins',
          vaccines: 'Vaccines',
          housing: 'Housing / pen preparation',
          bedding: 'Bedding / litter',
          equipment: 'Equipment (feeders, drinkers, etc.)',
          transport: 'Transport',
          electricity: 'Electricity / fuel',
          water: 'Water supply',
          labour: 'Labour',
          other: 'Other startup costs',
        };
        await addExpense({
          batch_id: activeBatch.id,
          category: step.category,
          description: descMap[step.id] || step.id,
          amount: value,
          date: activeBatch.start_date,
        });
      }
    }

    const nextStep = onboarding.currentStep + 1;
    const newState: OnboardingState = {
      ...onboarding,
      currentStep: nextStep,
      answers: newAnswers,
      feedBags: newFeedBags,
    };

    if (value > 0 && step.unit === 'currency') {
      const fmt = (n: number) => '₦' + n.toLocaleString();
      addMsg(makeReply(`✅ Logged **${fmt(value)}**`));
    } else if (step.id === 'feed_bags') {
      addMsg(makeReply(`✅ Noted: **${value} bags**`));
    } else if (value === 0) {
      addMsg(makeReply("⏭️ Skipped"));
    }

    if (nextStep >= ONBOARDING_STEPS.length) {
      // Onboarding complete
      newState.isActive = false;
      setOnboarding(newState);
      await fetchBatches();
      await fetchActiveBatch();
      setTimeout(() => {
        addMsg(makeReply(formatOnboardingSummary(newAnswers)));
      }, 500);
    } else {
      setOnboarding(newState);
      const next = ONBOARDING_STEPS[nextStep];
      setTimeout(() => {
        addMsg(makeReply(next.question));
      }, 400);
    }
  };

  const parseAndRespond = (text: string): ChatMessage => {
    if (!activeBatch) return makeReply("No active batch. Create one first!");
    const lower = text.toLowerCase();

    const feedUsageMatch = lower.match(/(?:used?\s+)?(\d+)\s*bags?\s*(?:of\s*)?feed/);
    if (feedUsageMatch) {
      const bags = parseInt(feedUsageMatch[1]);
      const remaining = activeBatch.feed_total_bags - activeBatch.feed_used_bags - bags;
      useFeed(bags);
      return makeReply(`✅ Logged **${bags} bag${bags > 1 ? 's' : ''}** of feed used.\n\nRemaining: **${Math.max(0, remaining)} bags**`);
    }

    const feedBuyMatch = lower.match(/(?:bought?|purchased?)\s+(\d+)\s*bags?\s*(?:of\s*)?feed\s*(?:for\s*)?[₦n]?\s*([\d,]+)/);
    if (feedBuyMatch) {
      const bags = parseInt(feedBuyMatch[1]);
      const cost = parseInt(feedBuyMatch[2].replace(/,/g, ''));
      purchaseFeed(bags, cost);
      return makeReply(`✅ Purchased **${bags} bags** of feed for **₦${cost.toLocaleString()}**.\n\nNew inventory: **${activeBatch.feed_total_bags - activeBatch.feed_used_bags + bags} bags**`);
    }

    const mortalityMatch = lower.match(/(\d+)\s*(?:birds?|chicken|animals?|fish|goats?|pigs?)\s*(?:died|dead|lost|death)/i)
      || lower.match(/(?:lost|died|death)\s*(\d+)\s*(?:birds?|chicken|animals?|fish|goats?|pigs?)?/i);
    if (mortalityMatch) {
      const count = parseInt(mortalityMatch[1]);
      addMortality({ batch_id: activeBatch.id, count, date: new Date().toISOString().split('T')[0] });
      const newCount = activeBatch.current_count - count;
      const rate = ((activeBatch.initial_count - newCount) / activeBatch.initial_count * 100).toFixed(1);
      let reply = `😔 Logged **${count}** death${count > 1 ? 's' : ''}.\n\nAlive: **${newCount}**\nMortality: **${rate}%**`;
      if (parseFloat(rate) > 5) {
        reply += '\n\n⚠️ **Warning:** Mortality above normal.\n\n• Check water quality\n• Check ventilation\n• Consult a vet';
      }
      return makeReply(reply);
    }

    const expenseMatch = lower.match(/(?:spent?|paid|bought?)\s*[₦n]?\s*([\d,]+)\s*(?:on|for)\s+(.+)/);
    if (expenseMatch) {
      const amount = parseInt(expenseMatch[1].replace(/,/g, ''));
      const desc = expenseMatch[2].trim();
      addExpense({
        batch_id: activeBatch.id,
        category: 'other',
        description: desc.charAt(0).toUpperCase() + desc.slice(1),
        amount,
        date: new Date().toISOString().split('T')[0],
      });
      return makeReply(`✅ Logged: **${desc}** — **₦${amount.toLocaleString()}**`);
    }

    return makeReply("I didn't catch that. Try:\n\n• \"Used 2 bags of feed\"\n• \"3 birds died today\"\n• \"Bought 10 bags feed for ₦130,000\"\n• \"Spent ₦5,000 on transport\"");
  };

  const handleChip = (action: string) => {
    if (onboarding?.isActive) return; // Disable chips during onboarding
    const prompts: Record<string, string> = {
      feed_usage: 'Used 2 bags of feed',
      mortality: '1 bird died today',
      expense: 'Spent ₦5,000 on transport',
      medication: 'Spent ₦8,000 on medication',
    };
    setInput(prompts[action] || '');
  };

  const currentStep = onboarding ? getCurrentStep(onboarding) : null;
  const onboardingProgress = onboarding?.isActive
    ? `Step ${onboarding.currentStep + 1} of ${ONBOARDING_STEPS.length}`
    : null;

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border/60 bg-card/80 backdrop-blur-sm">
        <div className="relative">
          <img src={logo} alt="HerdLedger" className="w-9 h-9 rounded-xl" />
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-profit rounded-full border-2 border-card" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-display font-semibold">HerdLedger Assistant</p>
          <p className="text-[10px] text-muted-foreground">
            {onboardingProgress ? `📋 Setup: ${onboardingProgress}` : 'Always online • Ready to help'}
          </p>
        </div>
      </div>

      {/* Onboarding progress bar */}
      {onboarding?.isActive && (
        <div className="px-4 pt-2">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full gradient-primary transition-all duration-500"
              style={{ width: `${((onboarding.currentStep) / ONBOARDING_STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pt-4 pb-2 space-y-3">
        {chatMessages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
      </div>

      {/* Quick chips – hidden during onboarding */}
      {!onboarding?.isActive && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide">
          {QUICK_CHIPS.map(chip => (
            <button
              key={chip.action}
              onClick={() => handleChip(chip.action)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-border/60 bg-card/80 backdrop-blur-sm text-sm font-medium text-foreground whitespace-nowrap active:scale-[0.97] hover:border-primary/30 hover:bg-primary/5 transition-all duration-200"
            >
              <chip.icon size={14} className="text-primary" />
              {chip.label}
            </button>
          ))}
        </div>
      )}

      <div className="px-4 pb-4 safe-bottom">
        <div className="flex gap-2 items-end">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
            placeholder={currentStep ? currentStep.placeholder : 'Type your farm activity...'}
            className="flex-1 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 touch-target transition-all"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim()}
            className="flex items-center justify-center w-12 h-12 rounded-2xl gradient-primary text-primary-foreground disabled:opacity-40 shadow-sm active:scale-[0.95] transition-all duration-200"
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
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-scale-in`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center mr-2 mt-1 shrink-0">
          <Bot size={14} className="text-primary-foreground" />
        </div>
      )}
      <div className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
        isUser ? 'gradient-primary text-primary-foreground rounded-2xl rounded-br-md shadow-sm' : 'bg-card border border-border/60 text-foreground rounded-2xl rounded-bl-md shadow-sm'
      }`}>
        {renderMarkdown(message.content)}
      </div>
    </div>
  );
}

function renderMarkdown(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

function makeReply(content: string): ChatMessage {
  return {
    id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    role: 'assistant',
    content,
    timestamp: new Date().toISOString(),
  };
}
