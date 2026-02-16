import { useEffect, useState } from 'react';

interface TreatOverlayProps {
  /** Whether the overlay should be visible */
  show: boolean;
  /** Duration in ms before auto-dismiss (default: 2000) */
  duration?: number;
  /** Callback when overlay finishes */
  onDone?: () => void;
}

/**
 * Full-screen "TREAT!" flash overlay.
 * Appears 0.5s after sound starts playing, auto-dismisses.
 */
export function TreatOverlay({ show, duration = 2000, onDone }: TreatOverlayProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!show) {
      setVisible(false);
      return;
    }

    setVisible(true);

    const timer = setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [show, duration, onDone]);

  if (!visible) return null;

  return (
    <div
      className="treat-overlay"
      role="alert"
      aria-live="assertive"
      aria-label="Give your dog a treat now!"
    >
      {/* Floating sparkles */}
      <span className="treat-sparkle" style={{ top: '10%', left: '10%', animationDelay: '0s' }}>
        ✨
      </span>
      <span className="treat-sparkle" style={{ top: '15%', right: '15%', animationDelay: '0.2s' }}>
        ⭐
      </span>
      <span className="treat-sparkle" style={{ bottom: '20%', left: '20%', animationDelay: '0.4s' }}>
        ✨
      </span>
      <span className="treat-sparkle" style={{ bottom: '15%', right: '10%', animationDelay: '0.1s' }}>
        🌟
      </span>
      <span className="treat-sparkle" style={{ top: '40%', left: '5%', animationDelay: '0.3s' }}>
        ✨
      </span>
      <span className="treat-sparkle" style={{ top: '35%', right: '8%', animationDelay: '0.5s' }}>
        ⭐
      </span>

      {/* Main content */}
      <div className="treat-emoji">🦴</div>
      <div className="treat-text">TREAT!</div>
      <div className="treat-subtext">Give your pup a reward! 🐾</div>
    </div>
  );
}
