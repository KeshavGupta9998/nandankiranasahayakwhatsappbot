import { useState, type FormEvent } from 'react';
import type { QuickChip } from '../data/ncplData';

interface ChatComposerProps {
  chips: QuickChip[];
  onSubmitText: (text: string) => void;
}

export function ChatComposer({ chips, onSubmitText }: ChatComposerProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = inputValue.trim();
    if (!val) return;
    setInputValue('');
    onSubmitText(val);
  };

  return (
    <footer className="sticky bottom-0 z-20 bg-whatsapp-wallpaper border-t border-light-outline-variant px-gutter-sm py-gutter-sm flex flex-col gap-gutter-sm">
      {chips.length > 0 && (
        <div className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar px-gutter-xs">
          {chips.map((chip, idx) => (
            <button
              key={`${chip.label}-${idx}`}
              type="button"
              onClick={chip.onClick}
              className="shrink-0 whitespace-nowrap px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-100 shadow-sm cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm">
        <label className="flex-1 flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            chat_bubble_outline
          </span>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            autoComplete="off"
            placeholder="Type Hi, Shop & Pin Code, or QR code..."
            className="w-full bg-transparent border-0 p-0 text-light-on-surface font-body text-body-md focus:ring-0 focus:outline-none"
          />
        </label>
        <button
          type="submit"
          aria-label="Send message"
          className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary transition-colors duration-100 hover:bg-light-primary active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            send
          </span>
        </button>
      </form>
    </footer>
  );
}
