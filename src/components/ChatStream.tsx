import { useEffect, useRef } from 'react';
import type { ChatMessage } from '../data/ncplData';

interface ChatStreamProps {
  messages: ChatMessage[];
  isTyping: boolean;
}

export function ChatStream({ messages, isTyping }: ChatStreamProps) {
  const streamRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = streamRef.current;
    if (!el) return;
    const timer = window.setTimeout(() => {
      el.scrollTop = el.scrollHeight;
    }, 40);
    return () => window.clearTimeout(timer);
  }, [messages, isTyping]);

  return (
    <>
      <main
        ref={streamRef}
        className="flex-1 min-h-0 overflow-y-auto px-gutter-md py-gutter-md flex flex-col gap-gutter-sm pb-gutter-xl"
      >
        <div className="flex justify-center my-gutter-xs">
          <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-sm shadow-sm">
            TODAY · NCPL KIRANA DIRECT
          </span>
        </div>

        {messages.map((msg) =>
          msg.sender === 'user' ? (
            <div key={msg.id} className="flex justify-end animate-bubble">
              <div className="max-w-[82%] bg-bubble-outgoing text-light-on-surface px-gutter-md py-gutter-sm rounded-md rounded-tr-sm shadow-sm">
                <p className="font-body text-body-md whitespace-pre-line">{msg.text}</p>
                <div className="flex items-center justify-end gap-gutter-xs mt-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                    {msg.time}
                  </span>
                  <span className="material-symbols-outlined text-light-secondary text-body-sm">
                    done_all
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div
              key={msg.id}
              className="flex flex-col items-start gap-gutter-xs max-w-[88%] animate-bubble"
            >
              <div className="w-full bg-bubble-incoming text-light-on-surface px-gutter-md py-gutter-sm rounded-md rounded-tl-sm shadow-sm">
                <div className="font-body text-body-md space-y-gutter-xs">{msg.content}</div>
                <div className="flex items-center justify-end mt-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                    {msg.time}
                  </span>
                </div>
              </div>

              {msg.buttons && msg.buttons.length > 0 && (
                <div className="w-full flex flex-col gap-gutter-xs mt-gutter-xs">
                  {msg.buttons.map((btn, idx) => (
                    <button
                      key={`${msg.id}-btn-${idx}`}
                      type="button"
                      onClick={btn.onClick}
                      className="w-full bg-light-surface-container-lowest hover:bg-light-surface-variant text-light-primary border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm flex items-center justify-center gap-gutter-sm font-label text-label-lg shadow-sm transition-colors duration-100 active:scale-[0.99] cursor-pointer"
                    >
                      {btn.icon && (
                        <span className="material-symbols-outlined text-title-md shrink-0">
                          {btn.icon}
                        </span>
                      )}
                      <span>{btn.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        )}
      </main>

      {isTyping && (
        <div className="px-gutter-md pb-gutter-sm">
          <div className="inline-flex items-center gap-gutter-xs bg-bubble-incoming text-light-on-surface-variant px-gutter-md py-gutter-sm rounded-md shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-light-primary animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-light-primary animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-light-primary animate-pulse" />
            <span className="font-body text-body-sm ml-gutter-xs">
              Nandan Sahayak is typing...
            </span>
          </div>
        </div>
      )}
    </>
  );
}
