import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  ExternalLink,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  type AssistantLocationLink,
  type AssistantReportRef,
  type AssistantResponse,
  askCityAssistant,
} from '../../services/assistantService';
import { HolographicOrb, type OrbState } from './HolographicOrb';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  meta?: Omit<AssistantResponse, 'answer'>;
}

interface AiCityAssistantProps {
  onSelectLocation?: (loc: AssistantLocationLink) => void;
  onSelectReport?: (reportId: string) => void;
}

const SUGGESTED_QUESTIONS = [
  'What civic issues are reported near RK Beach?',
  'Which neighborhood has the most unresolved reports?',
  'What is the current air quality?',
  'What is the status of my complaint?',
  'Which issues need urgent attention?',
];

const SESSION_HISTORY_KEY = 'pulse_ai_assistant_history';

function TypedText({
  text,
  animate,
  onDone,
}: {
  text: string;
  animate: boolean;
  onDone?: () => void;
}) {
  const [shown, setShown] = useState(animate ? '' : text);

  useEffect(() => {
    if (!animate) {
      setShown(text);
      return;
    }
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 3;
      if (idx >= text.length) {
        setShown(text);
        window.clearInterval(timer);
        onDone?.();
      } else {
        setShown(text.slice(0, idx));
      }
    }, 16);
    return () => window.clearInterval(timer);
  }, [text, animate, onDone]);

  return <span>{shown}</span>;
}

export function AiCityAssistant({ onSelectLocation, onSelectReport }: AiCityAssistantProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [orbState, setOrbState] = useState<OrbState>('idle');
  const [latestTypedId, setLatestTypedId] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Hello! I am the PULSE AI City Assistant for Visakhapatnam. Ask me about neighborhood civic issues, air quality, urgent alerts, or your complaint status.',
      },
    ];
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [messages, open, reducedMotion]);

  const handleSend = async (promptText?: string) => {
    const query = (promptText ?? input).trim();
    if (query.length < 2 || orbState === 'processing') return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setInput('');
    setOrbState('processing');

    const res = await askCityAssistant(query);
    const botId = `a-${Date.now()}`;
    setLatestTypedId(botId);
    setOrbState('responding');

    setMessages((prev) => [
      ...prev,
      {
        id: botId,
        role: 'assistant',
        text: res.answer,
        meta: {
          provider: res.provider,
          databaseConnected: res.databaseConnected,
          sources: res.sources,
          locations: res.locations,
          reports: res.reports,
          recommendations: res.recommendations,
          suggestedFollowUps: res.suggestedFollowUps,
          lastUpdated: res.lastUpdated,
        },
      },
    ]);

    if (reducedMotion) {
      setOrbState('idle');
    }
  };

  const handleClearHistory = () => {
    const reset: ChatMessage[] = [
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Conversation history cleared. Ask a new question about Visakhapatnam civic telemetry.',
      },
    ];
    setMessages(reset);
    try {
      sessionStorage.removeItem(SESSION_HISTORY_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            aria-label="PULSE AI City Assistant"
            className="w-[92vw] sm:w-[420px] max-h-[78vh] flex flex-col rounded-3xl bg-[#060913]/92 backdrop-blur-2xl border border-[#00F0FF]/30 shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-white/10 bg-white/[0.03]">
              <div className="flex items-center gap-3">
                <HolographicOrb state={orbState} size="sm" />
                <div>
                  <h2 className="font-display text-sm font-bold text-[#F8FAFC] flex items-center gap-1.5">
                    <span>AI City Assistant</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                  </h2>
                  <p className="font-mono-telemetry text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    State: <span className="text-[#00F0FF]">{orbState}</span> · Vizag Grounded
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  title="Clear private session history"
                  aria-label="Clear conversation history"
                  className="p-2 rounded-full text-[#94A3B8] hover:text-[#FF4D6D] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI City Assistant"
                  className="p-2 rounded-full text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-[#00F0FF]/20 to-[#8B5CF6]/25 border border-[#00F0FF]/35 text-[#F8FAFC]'
                        : 'bg-white/[0.05] border border-white/10 text-[#E2E8F0]'
                    }`}
                  >
                    {m.role === 'assistant' ? (
                      <TypedText
                        text={m.text}
                        animate={m.id === latestTypedId && !reducedMotion}
                        onDone={() => setOrbState('idle')}
                      />
                    ) : (
                      m.text
                    )}

                    {/* Clickable Map Locations */}
                    {m.meta?.locations && m.meta.locations.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.meta.locations.map((loc) => (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => {
                              onSelectLocation?.(loc);
                              setOpen(false);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/35 text-[11px] font-mono-telemetry text-[#00F0FF] hover:bg-[#00F0FF]/25 cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" aria-hidden="true" />
                            <span>{loc.name}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Clickable Report Status Chips */}
                    {m.meta?.reports && m.meta.reports.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {m.meta.reports.map((rep: AssistantReportRef) => (
                          <button
                            key={rep.id}
                            type="button"
                            onClick={() => onSelectReport?.(rep.id)}
                            className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-black/30 border border-white/10 hover:border-[#8B5CF6]/50 text-left text-[11px] cursor-pointer"
                          >
                            <span className="truncate text-[#F8FAFC]">
                              {rep.reportCode} · {rep.title}
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#8B5CF6] shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Recommendations */}
                    {m.meta?.recommendations && m.meta.recommendations.length > 0 && (
                      <p className="mt-2 text-[11px] text-[#10B981]">
                        Tip: {m.meta.recommendations[0]}
                      </p>
                    )}

                    {/* Sources & Last Updated */}
                    {m.meta && (
                      <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-telemetry text-[#94A3B8]">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-[#10B981]" aria-hidden="true" />
                          {m.meta.sources.length > 0
                            ? m.meta.sources.map((s) => s.label).join(' · ')
                            : m.meta.provider}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {new Date(m.meta.lastUpdated).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={listEndRef} />
            </div>

            {/* Suggested Question Chips */}
            <div className="px-4 py-2 border-t border-white/10 flex gap-1.5 overflow-x-auto no-scrollbar">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  disabled={orbState === 'processing'}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] text-[#CBD5E1] hover:border-[#00F0FF]/45 hover:text-[#00F0FF] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-white/10 flex items-center gap-2 bg-black/30"
            >
              <input
                type="text"
                value={input}
                onFocus={() => {
                  if (orbState === 'idle') setOrbState('listening');
                }}
                onBlur={() => {
                  if (orbState === 'listening') setOrbState('idle');
                }}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Vizag issues, AQI, or your report..."
                aria-label="Ask PULSE AI City Assistant"
                className="flex-1 bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#00F0FF]"
              />
              <button
                type="submit"
                disabled={input.trim().length < 2 || orbState === 'processing'}
                aria-label="Send question"
                className="p-2.5 rounded-xl bg-[#00F0FF] text-[#040711] hover:bg-[#38BDF8] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button with Holographic Orb */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI City Assistant' : 'Open AI City Assistant'}
        aria-expanded={open}
        className="group flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[#060913]/90 backdrop-blur-xl border border-[#00F0FF]/45 shadow-[0_10px_35px_rgba(0,240,255,0.25)] hover:border-[#00F0FF] transition-all cursor-pointer"
      >
        <HolographicOrb state={open ? orbState : 'idle'} size="sm" />
        <span className="hidden sm:inline font-display text-xs font-semibold tracking-wide text-[#F8FAFC] group-hover:text-[#00F0FF] transition-colors">
          Ask PULSE AI
        </span>
      </button>
    </div>
  );
}
