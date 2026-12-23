import { Loader2, MessageSquare, Send, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const SUGGESTIONS = [
  'Which services does YouthVerse offer?',
  'What are your starting website prices?',
  'How does your Discover-to-Grow process work?',
];

export const ChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Welcome to YouthVerse. Ask me about our services, pricing packages, project workflow, or how to start a conversation.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;
    setError('');
    setInput('');
    const history = messages.slice(-6);
    setMessages((prev) => [...prev, { role: 'user', text: content }]);
    setLoading(true);
    try {
      const data = await apiRequest<{ reply: string }>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: content, history }),
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach assistant.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div
          role="dialog"
          aria-label="YouthVerse Assistant"
          className="mb-3 flex h-[480px] w-[min(360px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[#E7E7E4] bg-white shadow-[0_24px_60px_-20px_rgba(8,10,10,0.3)]"
        >
          <div className="flex items-center justify-between bg-[#080A0A] px-4 py-3.5 text-white">
            <div>
              <div className="text-[14px] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                YouthVerse Assistant
              </div>
              <div className="text-[11px] text-[#B8F52A]">Services · Pricing · Enquiries</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#F5F5F3] p-4">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#080A0A] text-white'
                      : 'border border-[#E7E7E4] bg-white text-[#111111]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="rounded-lg border border-[#E7E7E4] bg-white px-2.5 py-1.5 text-left text-[12px] text-[#333333] transition-colors hover:border-[#111111]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {loading && (
              <div className="flex items-center gap-2 text-[12px] text-[#777777]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Thinking...
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {error}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[#E7E7E4] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services or pricing..."
              className="flex-1 rounded-xl border border-[#E7E7E4] bg-[#F5F5F3] px-3 py-2 text-[13px] text-[#111111] placeholder:text-[#777777] focus:border-[#111111] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#B8F52A] text-[#111111] transition-colors hover:bg-[#8FCB18] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#080A0A] px-4 text-[13px] font-semibold text-white shadow-[0_12px_30px_-8px_rgba(8,10,10,0.45)] transition-transform hover:-translate-y-0.5"
      >
        <MessageSquare className="h-4 w-4 text-[#B8F52A]" />
        <span className="whitespace-nowrap">{open ? 'Close Chat' : 'Ask YouthVerse'}</span>
      </button>
    </div>
  );
};
