import { useRef, useState, useCallback, useEffect } from 'react';

interface UseAudioPlaybackOptions {
  /** URL of the audio file */
  src: string;
  /** Initial volume 0-100 */
  initialVolume?: number;
  /** Callback when playback starts */
  onPlay?: () => void;
  /** Callback when playback ends */
  onEnded?: () => void;
}

interface UseAudioPlaybackReturn {
  /** Whether audio is currently playing */
  isPlaying: boolean;
  /** Current volume 0-100 */
  volume: number;
  /** Play the sound */
  play: () => void;
  /** Stop the sound */
  stop: () => void;
  /** Set volume 0-100 */
  setVolume: (v: number) => void;
  /** The audio element ref (attach to a hidden <audio>) */
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export function useAudioPlayback({
  src,
  initialVolume = 50,
  onPlay,
  onEnded,
}: UseAudioPlaybackOptions): UseAudioPlaybackReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceCreatedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(initialVolume);

  const onPlayRef = useRef(onPlay);
  const onEndedRef = useRef(onEnded);
  onPlayRef.current = onPlay;
  onEndedRef.current = onEnded;

  // Initialise Web Audio API gain node (only once)
  const ensureAudioContext = useCallback(() => {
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
  }, []); // volume is intentionally read from ref at init time

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || isPlaying) return;

    ensureAudioContext();

    // Apply current volume
    if (gainRef.current) {
      gainRef.current.gain.value = volume / 100;
    }

    // Resume audio context if suspended (iOS Safari requirement)
    audioCtxRef.current?.resume();
    audio.currentTime = 0;
    audio.play();
    setIsPlaying(true);
    onPlayRef.current?.();
  }, [isPlaying, volume, ensureAudioContext]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (gainRef.current) {
      gainRef.current.gain.value = v / 100;
    }
  }, []);

  // Handle audio ended event
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      setIsPlaying(false);
      onEndedRef.current?.();
    };

    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  return {
    isPlaying,
    volume,
    play,
    stop,
    setVolume,
    audioRef,
  };
}
