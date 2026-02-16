import * as React from 'react';
import { cn } from '@/lib/utils';

const CATEGORY_EMOJI_MAP: Record<string, string> = {
  fireworks: '🎆',
  'thunder/storms': '⛈️',
  household: '🏠',
  traffic: '🚗',
  animals: '🐕',
  'people/crowds': '👥',
  construction: '🏗️',
  custom: '🔊',
};

const EMOJI_PRESETS = [
  '🎆', '⛈️', '🏠', '🧹', '🔔', '🚗', '🐕', '👥', '🏗️', '🔊',
  '💥', '🎵', '🎶', '🔕', '📢', '🚨', '🌧️', '🐾', '🦴', '🐶',
  '🎉', '⭐', '✨', '🔥', '💜', '🧡', '💛',
];

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  category?: string;
  className?: string;
}

function EmojiPicker({ value, onChange, category, className }: EmojiPickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const defaultEmoji = category
    ? CATEGORY_EMOJI_MAP[category.toLowerCase()] || '🔊'
    : '🔊';

  const selectedEmoji = value || defaultEmoji;

  return (
    <div className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[var(--paws-border)] bg-white text-2xl shadow-[var(--paws-shadow-sm)] transition-all duration-200 hover:shadow-[var(--paws-shadow-md)] hover:border-[var(--paws-purple)] active:scale-95"
        aria-label={`Selected emoji: ${selectedEmoji}. Click to change.`}
      >
        {selectedEmoji}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute top-14 left-0 z-50 w-64 rounded-xl border-2 border-[var(--paws-border)] bg-white p-3 shadow-[var(--paws-shadow-lg)] animate-pop">
            <div className="grid grid-cols-7 gap-1">
              {EMOJI_PRESETS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onChange(emoji);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg text-xl transition-all duration-150 hover:bg-[var(--paws-purple-light)]/50 active:scale-90',
                    emoji === selectedEmoji &&
                      'bg-[var(--paws-purple-light)] ring-2 ring-[var(--paws-purple)]'
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export { EmojiPicker, CATEGORY_EMOJI_MAP, EMOJI_PRESETS };
