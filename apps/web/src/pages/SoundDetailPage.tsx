import { useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { VolumeSlider } from '@/components/ui/volume-slider';
import { useSound, useDeleteSound, useSessionsBySound, useTrainingPlan } from '@/api';

export function SoundDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: sound, isLoading: soundLoading } = useSound(id);
  const { data: sessions = [] } = useSessionsBySound(id);
  const { data: plan } = useTrainingPlan(id);
  const deleteMutation = useDeleteSound();

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceCreatedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(50);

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

  // Initialise Web Audio API gain node (only once)
  const ensureAudioContext = () => {
    const audio = audioRef.current;
    if (!audio || sourceCreatedRef.current) return;

    const ctx = new AudioContext();
    const source = ctx.createMediaElementSource(audio);
    const gain = ctx.createGain();
    gain.gain.value = volume / 100;
    source.connect(gain).connect(ctx.destination);

    audioCtxRef.current = ctx;
    gainRef.current = gain;
    sourceCreatedRef.current = true;
  };

  const handlePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    ensureAudioContext();

    if (isPlaying) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
    } else {
      // Resume audio context if suspended (iOS Safari requirement)
      audioCtxRef.current?.resume();
      audio.play();
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    if (gainRef.current) {
      gainRef.current.gain.value = v / 100;
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Delete "${sound.name}"? This will also delete all associated sessions.`)) {
      await deleteMutation.mutateAsync(sound.id);
      navigate('/sounds');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Back button */}
      <div className="flex items-center gap-3">
        <Link to="/sounds">
          <Button variant="ghost" size="icon">
            ←
          </Button>
        </Link>
        <h2 className="text-xl font-bold text-[var(--paws-text-primary)]">
          Sound Details
        </h2>
      </div>

      {/* Sound info */}
      <Card className="hover:-translate-y-0">
        <CardContent className="p-5 text-center">
          <span className="text-5xl">{sound.emoji}</span>
          <h2 className="text-xl font-bold text-[var(--paws-text-primary)] mt-2">
            {sound.name}
          </h2>
          <p className="text-sm text-[var(--paws-text-secondary)]">
            {sound.category} • {Math.round(sound.duration)}s
          </p>
        </CardContent>
      </Card>

      {/* Audio playback card */}
      <Card className="hover:-translate-y-0">
        <CardContent className="p-5 space-y-4">
          <h3 className="font-bold text-[var(--paws-text-primary)]">🔊 Playback</h3>

          {/* Volume slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--paws-text-secondary)]">Volume</span>
              <span className="font-semibold text-[var(--paws-text-primary)]">{volume}%</span>
            </div>
            <VolumeSlider value={volume} onChange={handleVolumeChange} />
          </div>

          {/* Play button */}
          <Button
            onClick={handlePlay}
            variant="secondary"
            className="w-full"
          >
            {isPlaying ? '⏹ Stop' : '▶️ Play Sound'}
          </Button>

          {/* Hidden audio element */}
          <audio
            ref={audioRef}
            src={sound.audioUrl}
            onEnded={() => setIsPlaying(false)}
            crossOrigin="anonymous"
            hidden
          />
        </CardContent>
      </Card>

      {/* Training stats */}
      <Card className="hover:-translate-y-0">
        <CardContent className="p-5">
          <h3 className="font-bold text-[var(--paws-text-primary)] mb-3">
            Training Progress
          </h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold text-[var(--paws-purple)]">
                {plan?.currentSessionNumber ?? 1}
              </p>
              <p className="text-xs text-[var(--paws-text-secondary)]">Current Session</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--paws-orange)]">
                {plan?.currentVolumeLevel ?? 5}%
              </p>
              <p className="text-xs text-[var(--paws-text-secondary)]">Volume Level</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--paws-text-primary)]">
                {sessions.length}
              </p>
              <p className="text-xs text-[var(--paws-text-secondary)]">Total Sessions</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Session history */}
      {sessions.length > 0 && (
        <section>
          <h3 className="font-bold text-[var(--paws-text-primary)] mb-3">
            Session History
          </h3>
          <div className="space-y-2">
            {sessions.map((session) => (
              <Card key={session.id} className="hover:-translate-y-0">
                <CardContent className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--paws-text-primary)]">
                      Session {session.sessionNumber}
                    </p>
                    <p className="text-xs text-[var(--paws-text-secondary)]">
                      {session.actualVolume}% • {session.durationCompleted} min
                    </p>
                  </div>
                  <span>{session.fullSessionCompleted ? '✅' : '⚠️'}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Actions */}
      <div className="space-y-3">
        <Link to={`/session/${sound.id}`} className="block">
          <Button className="w-full" size="lg">
            ▶️ Start Next Session
          </Button>
        </Link>
        <Button
          variant="danger"
          onClick={handleDelete}
          className="w-full"
          size="sm"
          disabled={deleteMutation.isPending}
        >
          {deleteMutation.isPending ? 'Deleting...' : 'Delete Sound'}
        </Button>
      </div>
    </div>
  );
}
