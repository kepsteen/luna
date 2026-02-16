import { useEffect, useState } from 'react';

interface ConfettiCelebrationProps {
  /** Whether to trigger the celebration */
  active: boolean;
  /** Duration in ms before cleanup (default: 3000) */
  duration?: number;
}

const CONFETTI_PIECES = ['🎉', '🎊', '⭐', '✨', '🐾', '🦴', '💜', '🧡'];

/**
 * Confetti / sparkle celebration animation for session completion.
 */
export function ConfettiCelebration({ active, duration = 3000 }: ConfettiCelebrationProps) {
  const [pieces, setPieces] = useState<
    Array<{ id: number; emoji: string; left: number; delay: number; size: number }>
  >([]);

  useEffect(() => {
    if (!active) {
      setPieces([]);
      return;
    }

    const newPieces = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      emoji: CONFETTI_PIECES[Math.floor(Math.random() * CONFETTI_PIECES.length)],
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      size: 16 + Math.random() * 20,
    }));
    setPieces(newPieces);

    const timer = setTimeout(() => setPieces([]), duration);
    return () => clearTimeout(timer);
  }, [active, duration]);

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            fontSize: `${p.size}px`,
            animationDelay: `${p.delay}s`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}
