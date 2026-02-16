import { useState, useCallback, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { VolumeSlider } from '@/components/ui/volume-slider';
import { TreatOverlay } from '@/components/TreatOverlay';
import { ConfettiCelebration } from '@/components/ConfettiCelebration';
import { Modal, ModalTitle, ModalDescription } from '@/components/ui/modal';
import {
  useSound,
  useTrainingPlan,
  useCreateSession,
  useUpsertTrainingPlan,
} from '@/api';
import { useSessionTimer } from '@/hooks/useSessionTimer';
import { useAudioPlayback } from '@/hooks/useAudioPlayback';

/** Session duration in seconds (10 minutes) */
const SESSION_DURATION = 10 * 60;
/** Delay before showing TREAT overlay after sound starts (ms) */
const TREAT_DELAY_MS = 500;

type SessionPhase = 'pre-session' | 'active' | 'complete' | 'ended-early';

export function SessionPage() {
  const { soundId } = useParams<{ soundId: string }>();
  const navigate = useNavigate();

  // Data queries
  const { data: sound, isLoading: soundLoading } = useSound(soundId);
  const { data: plan } = useTrainingPlan(soundId);

  // Mutations
  const createSession = useCreateSession();
  const upsertPlan = useUpsertTrainingPlan();

  // Session state
  const [phase, setPhase] = useState<SessionPhase>('pre-session');
  const [volume, setVolume] = useState(5);
  const [showTreat, setShowTreat] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [notes, setNotes] = useState('');
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [retryNext, setRetryNext] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const treatTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Computed plan values
  const sessionNumber = plan?.currentSessionNumber ?? 1;
  const suggestedVolume = plan?.currentVolumeLevel ?? 5;

  // Initialize volume from plan when it loads
  useEffect(() => {
    if (plan) {
      setVolume(plan.currentVolumeLevel);
    }
  }, [plan]);

  // Session timer
  const timer = useSessionTimer({
    duration: SESSION_DURATION,
    onComplete: useCallback(() => {
      setPhase('complete');
      setShowConfetti(true);
    }, []),
  });

  // Audio playback
  const audio = useAudioPlayback({
    src: sound?.audioUrl ?? '',
    initialVolume: volume,
    onPlay: () => {
      // Show TREAT! overlay after 0.5s delay
      treatTimerRef.current = setTimeout(() => {
        setShowTreat(true);
      }, TREAT_DELAY_MS);
    },
    onEnded: () => {
      // Sound finished playing
    },
  });

  // Keep audio volume synced
  useEffect(() => {
    audio.setVolume(volume);
  }, [volume]);

  // Cleanup treat timer on unmount
  useEffect(() => {
    return () => {
      if (treatTimerRef.current) clearTimeout(treatTimerRef.current);
    };
  }, []);

  // ─── Handlers ───

  const handleStartSession = () => {
    setPhase('active');
    timer.start();
  };

  const handlePlaySound = () => {
    if (!audio.isPlaying) {
      audio.play();
    }
  };

  const handleEndEarly = () => {
    setShowEndConfirm(true);
  };

  const handleConfirmEndEarly = () => {
    timer.pause();
    setShowEndConfirm(false);
    setPhase('ended-early');
  };

  const handleLogSession = async (completed: boolean) => {
    if (!sound || !soundId || isSaving) return;
    setIsSaving(true);

    try {
      const status = completed
        ? 'completed'
        : retryNext
          ? 'retry_scheduled'
          : 'ended_early';

      const elapsedMinutes = completed
        ? SESSION_DURATION / 60
        : timer.elapsedMinutes;

      // Create the session record
      await createSession.mutateAsync({
        soundId,
        soundName: sound.name,
        sessionNumber,
        plannedVolume: suggestedVolume,
        actualVolume: volume,
        durationCompleted: Math.round(elapsedMinutes * 10) / 10,
        fullSessionCompleted: completed,
        behavioralNotes: notes,
        status: status as 'completed' | 'ended_early' | 'retry_scheduled',
      });

      // Update training plan progression
      if (completed) {
        const newSessionsAtLevel = (plan?.sessionsAtCurrentLevel ?? 0) + 1;
        const requiredToProgress = plan?.sessionsRequiredToProgress ?? 3;

        let nextVolume = plan?.currentVolumeLevel ?? 5;
        let nextSessionsAtLevel = newSessionsAtLevel;

        // Progress to next volume tier if enough sessions completed
        if (newSessionsAtLevel >= requiredToProgress) {
          nextVolume = Math.min(100, nextVolume + 10);
          nextSessionsAtLevel = 0;
        }

        await upsertPlan.mutateAsync({
          soundId,
          currentSessionNumber: sessionNumber + 1,
          currentVolumeLevel: nextVolume,
          progressionStrategy: plan?.progressionStrategy ?? 'conservative',
          sessionsAtCurrentLevel: nextSessionsAtLevel,
          sessionsRequiredToProgress: requiredToProgress,
          lastSessionDate: new Date().toISOString(),
          retryScheduled: false,
        });
      } else {
        // For early termination, either schedule retry or just increment
        await upsertPlan.mutateAsync({
          soundId,
          currentSessionNumber: retryNext ? sessionNumber : sessionNumber + 1,
          currentVolumeLevel: plan?.currentVolumeLevel ?? 5,
          progressionStrategy: plan?.progressionStrategy ?? 'conservative',
          sessionsAtCurrentLevel: plan?.sessionsAtCurrentLevel ?? 0,
          sessionsRequiredToProgress: plan?.sessionsRequiredToProgress ?? 3,
          lastSessionDate: new Date().toISOString(),
          retryScheduled: retryNext,
        });
      }

      // Navigate back to sound detail
      navigate(`/sounds/${soundId}`);
    } catch (err) {
      console.error('Failed to save session:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Loading / Error states ───

  if (soundLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center animate-fade-in">
          <div className="text-4xl mb-3">🔊</div>
          <p className="text-[var(--paws-text-secondary)]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!sound) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-3xl mb-3">🔍</p>
        <p className="text-[var(--paws-text-secondary)]">Sound not found</p>
        <Link to="/sounds" className="mt-4 inline-block">
          <Button variant="secondary">← Back to Sounds</Button>
        </Link>
      </div>
    );
  }

  // ─── Pre-Session Screen ───

  if (phase === 'pre-session') {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <Link to={`/sounds/${soundId}`}>
            <Button variant="ghost" size="icon">
              ←
            </Button>
          </Link>
          <h2 className="text-xl font-bold text-[var(--paws-text-primary)]">
            Training Session
          </h2>
        </div>

        <Card className="hover:-translate-y-0">
          <CardContent className="p-6 text-center">
            <span className="text-5xl">{sound.emoji}</span>
            <h2 className="text-xl font-bold text-[var(--paws-text-primary)] mt-3">
              {sound.name}
            </h2>
            <p className="text-sm text-[var(--paws-text-secondary)] mt-1">
              Session #{sessionNumber}
              {plan?.retryScheduled && (
                <span className="ml-2 text-[var(--paws-orange)]">(Retry)</span>
              )}
            </p>
          </CardContent>
        </Card>

        {/* Suggested settings */}
        <Card className="hover:-translate-y-0">
          <CardContent className="p-5 space-y-4">
            <h3 className="font-bold text-[var(--paws-text-primary)]">
              📋 Suggested Settings
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded-xl bg-[var(--paws-bg-primary)]">
                <p className="text-xs text-[var(--paws-text-secondary)]">Volume</p>
                <p className="text-2xl font-bold text-[var(--paws-purple)]">
                  {suggestedVolume}%
                </p>
              </div>
              <div className="text-center p-3 rounded-xl bg-[var(--paws-bg-primary)]">
                <p className="text-xs text-[var(--paws-text-secondary)]">Duration</p>
                <p className="text-2xl font-bold text-[var(--paws-text-primary)]">
                  10 min
                </p>
              </div>
            </div>

            {/* Editable volume */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--paws-text-secondary)]">
                  Adjust Volume
                </span>
                <span className="font-semibold text-[var(--paws-text-primary)]">
                  {volume}%
                </span>
              </div>
              <VolumeSlider value={volume} onChange={setVolume} />
            </div>
          </CardContent>
        </Card>

        {/* Encouragement */}
        <div className="text-center">
          <p className="text-sm text-[var(--paws-text-secondary)]">
            You've got this! 🐾
          </p>
        </div>

        <Button onClick={handleStartSession} className="w-full" size="lg">
          ▶️ Start Session
        </Button>

        {/* Hidden audio element for pre-loading */}
        <audio
          ref={audio.audioRef}
          src={sound.audioUrl}
          crossOrigin="anonymous"
          preload="auto"
          hidden
        />
      </div>
    );
  }

  // ─── Active Session Screen ───

  if (phase === 'active') {
    return (
      <div className="space-y-6 animate-fade-in">
        {/* TREAT! Overlay */}
        <TreatOverlay
          show={showTreat}
          duration={2000}
          onDone={() => setShowTreat(false)}
        />

        {/* Session header */}
        <div className="text-center">
          <span className="text-4xl">{sound.emoji}</span>
          <h2 className="text-lg font-bold text-[var(--paws-text-primary)] mt-2">
            {sound.name}
          </h2>
          <p className="text-sm text-[var(--paws-text-secondary)]">
            Session #{sessionNumber}
          </p>
        </div>

        {/* Timer */}
        <Card className="hover:-translate-y-0">
          <CardContent className="p-6 text-center">
            <p className="text-xs text-[var(--paws-text-secondary)] mb-1">
              ⏱️ Time Remaining
            </p>
            <p
              className={`text-5xl font-bold tabular-nums ${
                timer.remaining <= 60
                  ? 'text-[var(--paws-orange)] timer-warning'
                  : 'text-[var(--paws-text-primary)]'
              }`}
            >
              {timer.display}
            </p>
          </CardContent>
        </Card>

        {/* Volume control */}
        <Card className="hover:-translate-y-0">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--paws-text-secondary)]">
                🔊 Volume
              </span>
              <span className="font-semibold text-[var(--paws-purple)]">
                {volume}%
              </span>
            </div>
            <VolumeSlider value={volume} onChange={setVolume} />
          </CardContent>
        </Card>

        {/* Play button */}
        <Button
          onClick={handlePlaySound}
          disabled={audio.isPlaying}
          className="w-full"
          size="lg"
        >
          {audio.isPlaying ? '🔊 Playing...' : '🔊 PLAY SOUND'}
        </Button>

        {/* End early */}
        <div className="text-center">
          <Button variant="danger" size="sm" onClick={handleEndEarly}>
            End Session Early
          </Button>
        </div>

        {/* End early confirmation modal */}
        <Modal open={showEndConfirm} onClose={() => setShowEndConfirm(false)}>
          <ModalTitle>End Session Early?</ModalTitle>
          <ModalDescription>
            Are you sure you want to end this session? Your progress so far will
            be saved.
          </ModalDescription>
          <div className="flex gap-3 mt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowEndConfirm(false)}
            >
              Keep Going
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleConfirmEndEarly}
            >
              End Session
            </Button>
          </div>
        </Modal>

        {/* Hidden audio element */}
        <audio
          ref={audio.audioRef}
          src={sound.audioUrl}
          crossOrigin="anonymous"
          preload="auto"
          hidden
        />
      </div>
    );
  }

  // ─── Session Complete Screen ───

  if (phase === 'complete') {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <ConfettiCelebration active={showConfetti} />

        <Card className="hover:-translate-y-0">
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-2">🎉 ✨ 🎊</div>
            <h2 className="text-2xl font-bold text-[var(--paws-text-primary)]">
              Session Complete!
            </h2>
            <p className="text-[var(--paws-text-secondary)] mt-1">
              Amazing work! ⭐
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-center gap-2 text-sm text-[var(--paws-text-secondary)]">
                <span className="text-xl">{sound.emoji}</span>
                <span className="font-semibold text-[var(--paws-text-primary)]">
                  {sound.name}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-2 rounded-lg bg-[var(--paws-bg-primary)]">
                  <p className="text-xs text-[var(--paws-text-secondary)]">Session</p>
                  <p className="font-bold text-[var(--paws-purple)]">
                    #{sessionNumber}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-[var(--paws-bg-primary)]">
                  <p className="text-xs text-[var(--paws-text-secondary)]">Duration</p>
                  <p className="font-bold text-[var(--paws-text-primary)]">10 min</p>
                </div>
                <div className="p-2 rounded-lg bg-[var(--paws-bg-primary)]">
                  <p className="text-xs text-[var(--paws-text-secondary)]">Volume</p>
                  <p className="font-bold text-[var(--paws-orange)]">{volume}%</p>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="mt-6 text-left">
              <label className="text-sm font-medium text-[var(--paws-text-secondary)]">
                Session Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How did your pup do? Any behaviors to note..."
                className="mt-1 w-full rounded-xl border-2 border-[var(--paws-border)] bg-white p-3 text-sm text-[var(--paws-text-primary)] placeholder:text-[var(--paws-text-secondary)]/50 focus:outline-none focus:border-[var(--paws-purple)] transition-colors min-h-[80px] resize-none"
              />
            </div>

            <Button
              className="w-full mt-4"
              size="lg"
              onClick={() => handleLogSession(true)}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'LOG SESSION ✓'}
            </Button>

            <div className="text-right mt-2 text-2xl opacity-30 select-none" aria-hidden="true">
              🐾
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Ended Early Screen ───

  if (phase === 'ended-early') {
    return (
      <div className="space-y-6 animate-fade-in-up">
        <Card className="hover:-translate-y-0">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-[var(--paws-text-primary)] text-center">
              Session Ended Early
            </h2>
            <p className="text-sm text-[var(--paws-text-secondary)] text-center mt-1">
              That's okay! Every session helps. 💜
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-center gap-2 text-sm text-[var(--paws-text-secondary)]">
                <span className="text-xl">{sound.emoji}</span>
                <span className="font-semibold text-[var(--paws-text-primary)]">
                  {sound.name}
                </span>
                <span>— Session #{sessionNumber}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-2 rounded-lg bg-[var(--paws-bg-primary)]">
                  <p className="text-xs text-[var(--paws-text-secondary)]">Duration</p>
                  <p className="font-bold text-[var(--paws-text-primary)]">
                    {timer.elapsedMinutes} min
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-[var(--paws-bg-primary)]">
                  <p className="text-xs text-[var(--paws-text-secondary)]">Volume</p>
                  <p className="font-bold text-[var(--paws-orange)]">{volume}%</p>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="mt-5">
              <label className="text-sm font-medium text-[var(--paws-text-secondary)]">
                What happened?
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe what happened..."
                className="mt-1 w-full rounded-xl border-2 border-[var(--paws-border)] bg-white p-3 text-sm text-[var(--paws-text-primary)] placeholder:text-[var(--paws-text-secondary)]/50 focus:outline-none focus:border-[var(--paws-purple)] transition-colors min-h-[80px] resize-none"
              />
            </div>

            {/* Retry option */}
            <div className="mt-5">
              <p className="text-sm font-medium text-[var(--paws-text-primary)] mb-2">
                Would you like to retry this session?
              </p>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-xl border-2 border-[var(--paws-border)] cursor-pointer hover:bg-[var(--paws-bg-primary)] transition-colors">
                  <input
                    type="radio"
                    name="retry"
                    checked={retryNext}
                    onChange={() => setRetryNext(true)}
                    className="accent-[var(--paws-purple)] w-4 h-4"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--paws-text-primary)]">
                      Yes, retry next time
                    </p>
                    <p className="text-xs text-[var(--paws-text-secondary)]">
                      Same settings will be used
                    </p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl border-2 border-[var(--paws-border)] cursor-pointer hover:bg-[var(--paws-bg-primary)] transition-colors">
                  <input
                    type="radio"
                    name="retry"
                    checked={!retryNext}
                    onChange={() => setRetryNext(false)}
                    className="accent-[var(--paws-purple)] w-4 h-4"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--paws-text-primary)]">
                      No, continue with planned progression
                    </p>
                    <p className="text-xs text-[var(--paws-text-secondary)]">
                      Mark as incomplete and move on
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <Button
              className="w-full mt-5"
              onClick={() => handleLogSession(false)}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save & Exit'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
