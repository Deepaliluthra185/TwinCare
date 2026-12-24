'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '@/lib/useAuth';
import { ArrowUp, MessageSquare, ShieldAlert, AlertTriangle, Stethoscope } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  isEmergency?: boolean;
  isNew?: boolean;
}

function StreamedText({
  text,
  render,
}: {
  text: string;
  render: (t: string) => React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();
  const [shown, setShown] = useState(prefersReduced ? text.length : 0);

  useEffect(() => {
    if (prefersReduced) {
      setShown(text.length);
      return;
    }
    const step = Math.max(4, Math.ceil(text.length / 45));
    const timer = setInterval(() => {
      setShown((prev) => {
        if (prev + step >= text.length) {
          clearInterval(timer);
          return text.length;
        }
        return prev + step;
      });
    }, 16);
    return () => clearInterval(timer);
  }, [text, prefersReduced]);

  return <>{render(text.slice(0, shown))}</>;
}

const SUGGESTIONS = [
  'What does my hemoglobin level mean?',
  'Why is my energy low?',
  'What systems does Metformin affect?',
  'How can I improve my sleep?',
  'What does my HbA1c result mean?',
];

export default function AssistantPage() {
  const { profile, token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [noKey, setNoKey] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefill = sessionStorage.getItem('tc_assistant_prefill');
    if (prefill) {
      setInput(prefill);
      sessionStorage.removeItem('tc_assistant_prefill');
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    if (!profile || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/chat?profileId=${profile.id}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.data) setMessages(json.data);
    } finally {
      setLoading(false);
    }
  }, [profile, token]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || !profile || !token || sending) return;
    setInput('');
    setSending(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: msg,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ profileId: profile.id, message: msg, language }),
      });
      const json = await res.json();
      if (res.status === 401) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString() + '_err',
            role: 'assistant',
            content: 'Your session has expired. Please sign out and sign in again.',
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }
      if (res.status === 503) {
        setNoKey(true);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString() + '_err',
            role: 'assistant',
            content:
              json.error ||
              'AI service not configured. Add your GEMINI_API_KEY to the .env file and restart the server.',
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString() + '_err',
            role: 'assistant',
            content: json.error || 'Failed to get a response. Please try again.',
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }
      if (json.data?.response) {
        setNoKey(false);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString() + '_ai',
            role: 'assistant',
            content: json.data.response,
            createdAt: new Date().toISOString(),
            isEmergency: Boolean(json.data.isEmergency),
            isNew: !json.data.isEmergency,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString() + '_err',
          role: 'assistant',
          content: 'Failed to get a response. Please try again.',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const formatContent = (text: string) =>
    text.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return (
          <p key={i} className="font-semibold mt-1 m-0" style={{ color: 'var(--text-primary)' }}>
            {line.slice(2, -2)}
          </p>
        );
      }
      if (line.startsWith('- ')) {
        return (
          <li key={i} className="ml-4" style={{ color: 'var(--text-secondary)' }}>
            {line.slice(2)}
          </li>
        );
      }
      if (line.trim() === '') return <div key={i} className="h-2" />;
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className="m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {part.slice(2, -2)}
              </strong>
            ) : (
              part
            )
          )}
        </p>
      );
    });

  return (
    <div
      className="flex flex-col"
      style={{ height: 'calc(100vh - 0px)', maxWidth: 960, margin: '0 auto', padding: '16px 20px 20px' }}
    >
      {/* Glass Header */}
      <div className="tc-glass flex-shrink-0 px-5 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'var(--accent)', color: '#FFFFFF' }}
          >
            <MessageSquare size={18} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h1 className="tc-section-title" style={{ fontSize: '1.15rem' }}>
              AI health assistant
            </h1>
            <p className="tc-caption m-0 truncate">Grounded in your health data, not a diagnosis</p>
          </div>
        </div>
        <select
          className="tc-input"
          aria-label="Assistant language"
          style={{ width: 'auto', borderRadius: 9999, padding: '6px 14px', fontSize: '13px' }}
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
        </select>
      </div>

      {noKey && (
        <div
          className="flex-shrink-0 mt-3 rounded-2xl px-4 py-2.5 text-sm flex items-center gap-2"
          style={{
            background: 'rgba(255, 250, 235, 0.92)',
            border: '1px solid rgba(217, 119, 6, 0.30)',
            color: 'var(--status-mild)',
          }}
        >
          <AlertTriangle size={16} className="shrink-0" />
          <span>
            Add <code className="px-1.5 py-0.5 rounded bg-white/80 font-mono text-xs">GEMINI_API_KEY</code> to your{' '}
            <code className="px-1.5 py-0.5 rounded bg-white/80 font-mono text-xs">.env</code> file and restart the server.
          </span>
        </div>
      )}

      {/* Disclaimer */}
      <div
        className="flex-shrink-0 mt-3 rounded-full px-4 py-2 text-xs flex items-center gap-2"
        style={{
          background: 'rgba(255, 255, 255, 0.65)',
          border: '1px solid rgba(255, 255, 255, 0.85)',
          color: 'var(--text-secondary)',
        }}
      >
        <Stethoscope size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
        <span>
          This is health information, not a medical diagnosis. Emergency keywords are detected immediately.
        </span>
      </div>

      {/* Messages (opaque white bubbles for crisp readability) */}
      <div className="flex-1 overflow-y-auto py-5 space-y-4">
        {loading ? (
          <div className="space-y-4 py-4">
            <div className="flex justify-start">
              <Skeleton height={64} width="68%" radius={20} />
            </div>
            <div className="flex justify-end">
              <Skeleton height={44} width="46%" radius={20} />
            </div>
            <div className="flex justify-start">
              <Skeleton height={78} width="62%" radius={20} />
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="max-w-lg mx-auto text-center pt-6">
            <span
              className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{
                background: 'rgba(255, 255, 255, 0.82)',
                color: 'var(--accent)',
                boxShadow: 'var(--shadow-soft)',
              }}
            >
              <ShieldAlert size={24} strokeWidth={1.6} />
            </span>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Ask anything about your lab results, symptoms, sleep, or medicines. Answers use your health twin profile.
            </p>
            <div className="space-y-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="tc-lift block w-full text-left px-5 py-3 text-sm font-medium cursor-pointer"
                  style={{
                    background: 'rgba(255, 255, 255, 0.86)',
                    border: '1px solid rgba(255, 255, 255, 0.96)',
                    borderRadius: 18,
                    color: 'var(--text-primary)',
                    boxShadow: 'var(--shadow-soft)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[85%] px-5 py-3.5 text-sm"
                  style={
                    msg.role === 'user'
                      ? {
                          background: 'var(--navy-pill)',
                          color: '#FFFFFF',
                          borderRadius: '22px 22px 6px 22px',
                          boxShadow: '0 8px 22px rgba(20, 24, 43, 0.16)',
                        }
                      : msg.isEmergency
                      ? {
                          background: '#FFF5F5',
                          color: 'var(--text-primary)',
                          border: '1.5px solid rgba(220, 38, 38, 0.45)',
                          borderLeft: '4px solid #DC2626',
                          borderRadius: '20px 20px 20px 6px',
                          boxShadow: '0 8px 24px rgba(220, 38, 38, 0.10)',
                        }
                      : {
                          background: 'rgba(255, 255, 255, 0.92)',
                          color: 'var(--text-primary)',
                          border: '1px solid rgba(255, 255, 255, 0.96)',
                          borderRadius: '22px 22px 22px 6px',
                          boxShadow: 'var(--shadow-soft)',
                        }
                  }
                >
                  {msg.role === 'assistant' ? (
                    <div className="space-y-1">
                      {msg.isEmergency && (
                        <p className="flex items-center gap-1.5 text-xs font-semibold m-0 mb-1" style={{ color: 'var(--status-attention)' }}>
                          <ShieldAlert size={14} /> Urgent safety alert
                        </p>
                      )}
                      {msg.isNew ? (
                        <StreamedText text={msg.content} render={formatContent} />
                      ) : (
                        formatContent(msg.content)
                      )}
                    </div>
                  ) : (
                    <span className="leading-relaxed">{msg.content}</span>
                  )}
                  <p
                    className="text-[11px] mt-1.5 mb-0 text-right"
                    style={{ opacity: msg.role === 'user' ? 0.72 : 0.65 }}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </motion.div>
            ))}
            {sending && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div
                  className="px-5 py-3.5 inline-flex items-center gap-1.5"
                  aria-label="Assistant is typing"
                  style={{
                    background: 'rgba(255, 255, 255, 0.92)',
                    borderRadius: '22px 22px 22px 6px',
                    boxShadow: 'var(--shadow-soft)',
                  }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
                      transition={{
                        duration: 0.95,
                        repeat: Infinity,
                        delay: i * 0.16,
                        ease: 'easeInOut',
                      }}
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                        display: 'inline-block',
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Glass Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex-shrink-0 tc-glass p-2 pl-5 flex items-center gap-2"
        style={{ borderRadius: 9999 }}
      >
        <input
          type="text"
          className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm"
          style={{ color: 'var(--text-primary)', fontFamily: 'inherit' }}
          placeholder="Ask about symptoms, medicines, or lab values…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={sending || !input.trim()}
          className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center border-0 cursor-pointer disabled:opacity-45"
          style={{
            background: 'var(--accent)',
            color: '#FFFFFF',
            boxShadow: '0 6px 16px rgba(47, 91, 234, 0.28)',
          }}
        >
          <ArrowUp size={17} strokeWidth={2} />
        </button>
      </form>
    </div>
  );
}
