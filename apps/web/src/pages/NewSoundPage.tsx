import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { EmojiPicker } from '@/components/ui/emoji-picker';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { useCreateSound } from '@/api';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { SOUND_CATEGORIES, CATEGORY_EMOJI_DEFAULTS, type SoundCategory } from '@/lib/types';

/**
 * Full sound recording + metadata page (Phase 2).
 *
 * Flow:
 *  1. Record audio (with live waveform)
 *  2. Preview playback
 *  3. Fill in name / category / emoji
 *  4. Save
 */
export function NewSoundPage() {
  const navigate = useNavigate();
  const createSound = useCreateSound();

  // Recorder
  const recorder = useAudioRecorder();
  const previewRef = useRef<HTMLAudioElement | null>(null);

  // Metadata form
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SoundCategory>('Custom');
  const [emoji, setEmoji] = useState('🔊');

  // Whether the preview audio is playing
  const [isPlaying, setIsPlaying] = useState(false);

  // Form validation
  const canSave = recorder.audioBlob && name.trim().length > 0 && !createSound.isPending;

  // ---------- Handlers ----------

  const handleCategoryChange = (cat: SoundCategory) => {
    setCategory(cat);
    // Auto-set emoji to category default if still on generic icon
    if (emoji === '🔊' || emoji === CATEGORY_EMOJI_DEFAULTS[category]) {
      setEmoji(CATEGORY_EMOJI_DEFAULTS[cat]);
    }
  };

  const togglePreview = () => {
    const audio = previewRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  const handleSave = async () => {
    if (!recorder.audioBlob || !name.trim()) return;

    try {
      await createSound.mutateAsync({
        name: name.trim(),
        category,
        emoji,
        audioBlob: recorder.audioBlob,
        duration: recorder.duration,
      });
      navigate('/sounds');
    } catch {
      // Error is surfaced via createSound.error
    }
  };

  // ---------- Sub-views ----------

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/sounds">
          <Button variant="ghost" size="icon">
            ←
          </Button>
        </Link>
        <h2 className="text-xl font-bold text-[var(--paws-text-primary)]">
          Add New Sound
        </h2>
      </div>

      {/* ======= Recording Section ======= */}
      <Card className="hover:-translate-y-0">
        <CardContent className="p-5 space-y-4">
          <h3 className="font-bold text-[var(--paws-text-primary)]">
            🎙️ Record Sound
          </h3>

          {/* Waveform / idle illustration */}
          <div className="rounded-xl bg-[var(--paws-bg-primary)] border-2 border-[var(--paws-border)] overflow-hidden">
            {recorder.state === 'recording' ? (
              <WaveformVisualizer data={recorder.waveform} isRecording className="rounded-xl" />
            ) : recorder.state === 'stopped' ? (
              <div className="flex items-center justify-center" style={{ height: 80 }}>
                <span className="text-3xl">🎵</span>
              </div>
            ) : (
              <div className="flex items-center justify-center" style={{ height: 80 }}>
                <span className="text-[var(--paws-text-secondary)] text-sm">
                  Tap the button below to start recording
                </span>
              </div>
            )}
          </div>

          {/* Timer */}
          {(recorder.state === 'recording' || recorder.state === 'stopped') && (
            <p className="text-center text-lg font-mono font-semibold text-[var(--paws-text-primary)]">
              {recorder.state === 'recording'
                ? `⏺ ${formatTime(recorder.elapsed)} / 0:30`
                : `${recorder.duration.toFixed(1)}s recorded`}
            </p>
          )}

          {/* Error */}
          {recorder.error && (
            <p className="text-sm text-center text-[#E11D48] bg-[#FFF1F2] rounded-xl px-3 py-2">
              {recorder.error}
            </p>
          )}

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            {recorder.state === 'idle' && (
              <Button onClick={recorder.start} size="lg" className="min-w-[160px]">
                🎙️ Start Recording
              </Button>
            )}

            {recorder.state === 'requesting' && (
              <Button disabled size="lg" className="min-w-[160px]">
                Requesting mic…
              </Button>
            )}

            {recorder.state === 'recording' && (
              <Button onClick={recorder.stop} variant="danger" size="lg" className="min-w-[160px]">
                ⏹ Stop
              </Button>
            )}

            {recorder.state === 'stopped' && (
              <>
                <Button onClick={togglePreview} variant="secondary" size="sm">
                  {isPlaying ? '⏹ Stop' : '▶️ Preview'}
                </Button>
                <Button onClick={recorder.reset} variant="ghost" size="sm">
                  🔄 Re-record
                </Button>
              </>
            )}
          </div>

          {/* Hidden audio element for preview playback */}
          {recorder.audioUrl && (
            <audio
              ref={previewRef}
              src={recorder.audioUrl}
              onEnded={() => setIsPlaying(false)}
              hidden
            />
          )}

          <p className="text-xs text-center text-[var(--paws-text-secondary)]">
            Max 30 seconds • Records in your browser
          </p>
        </CardContent>
      </Card>

      {/* ======= Metadata Section (visible after recording) ======= */}
      {recorder.state === 'stopped' && (
        <Card className="hover:-translate-y-0 animate-fade-in-up">
          <CardContent className="p-5 space-y-4">
            <h3 className="font-bold text-[var(--paws-text-primary)]">
              ✏️ Sound Details
            </h3>

            {/* Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="sound-name"
                className="text-sm font-medium text-[var(--paws-text-primary)]"
              >
                Name <span className="text-[#E11D48]">*</span>
              </label>
              <Input
                id="sound-name"
                placeholder="e.g. Fireworks outside"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                autoFocus
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--paws-text-primary)]">
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {SOUND_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 border-2 ${
                      category === cat
                        ? 'bg-[var(--paws-purple)] text-white border-[var(--paws-purple)]'
                        : 'bg-white text-[var(--paws-text-secondary)] border-[var(--paws-border)] hover:border-[var(--paws-purple)] hover:text-[var(--paws-purple)]'
                    }`}
                  >
                    {CATEGORY_EMOJI_DEFAULTS[cat]} {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Emoji */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--paws-text-primary)]">
                Icon
              </label>
              <div className="flex items-center gap-3">
                <EmojiPicker value={emoji} onChange={setEmoji} category={category} />
                <span className="text-sm text-[var(--paws-text-secondary)]">
                  Tap to change the sound icon
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ======= Save Button ======= */}
      {recorder.state === 'stopped' && (
        <div className="space-y-3 animate-fade-in-up">
          {createSound.isError && (
            <p className="text-sm text-center text-[#E11D48] bg-[#FFF1F2] rounded-xl px-3 py-2">
              {createSound.error?.message ?? 'Failed to save sound'}
            </p>
          )}
          <Button
            className="w-full"
            size="lg"
            disabled={!canSave}
            onClick={handleSave}
          >
            {createSound.isPending ? '💾 Saving…' : '💾 Save Sound'}
          </Button>
        </div>
      )}
    </div>
  );
}
