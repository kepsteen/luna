import { useState, useRef, useCallback, useEffect } from 'react';

export type RecorderState = 'idle' | 'requesting' | 'recording' | 'stopped';

export interface UseAudioRecorderReturn {
  /** Current state of the recorder */
  state: RecorderState;
  /** Elapsed recording time in seconds */
  elapsed: number;
  /** Live waveform data (0-255, length = analyserFftSize / 2) — updates at ~60 fps while recording */
  waveform: Uint8Array;
  /** The recorded audio Blob (available after stopping) */
  audioBlob: Blob | null;
  /** Object URL for the recorded audio (for playback preview) */
  audioUrl: string | null;
  /** Duration of the recording in seconds */
  duration: number;
  /** Start recording */
  start: () => Promise<void>;
  /** Stop recording */
  stop: () => void;
  /** Reset back to idle */
  reset: () => void;
  /** Any error that occurred */
  error: string | null;
}

const MAX_RECORDING_SECONDS = 30;

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [state, setState] = useState<RecorderState>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [waveform, setWaveform] = useState<Uint8Array>(new Uint8Array(0));
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cleanup = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    mediaRecorderRef.current = null;
    audioContextRef.current = null;
    analyserRef.current = null;
    streamRef.current = null;
    timerRef.current = null;
    animFrameRef.current = null;
  }, []);

  const updateWaveform = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(data);
    setWaveform(data);

    animFrameRef.current = requestAnimationFrame(updateWaveform);
  }, []);

  const start = useCallback(async () => {
    try {
      setError(null);
      setState('requesting');

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Set up audio context + analyser for waveform visualization
      const audioCtx = new AudioContext();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Determine MIME type support
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : undefined; // let browser pick

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setAudioBlob(blob);

        // Revoke previous URL if any
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        const endElapsed = (Date.now() - startTimeRef.current) / 1000;
        setDuration(Math.round(endElapsed * 10) / 10);
        setState('stopped');
      };

      recorder.onerror = () => {
        setError('Recording failed');
        cleanup();
        setState('idle');
      };

      recorder.start(250); // collect data every 250ms
      startTimeRef.current = Date.now();
      setElapsed(0);
      setState('recording');

      // Start waveform animation
      updateWaveform();

      // Start elapsed timer
      timerRef.current = setInterval(() => {
        const secs = (Date.now() - startTimeRef.current) / 1000;
        setElapsed(Math.floor(secs));

        // Auto-stop at max duration
        if (secs >= MAX_RECORDING_SECONDS) {
          recorder.stop();
          if (timerRef.current) clearInterval(timerRef.current);
          if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
          streamRef.current?.getTracks().forEach((t) => t.stop());
        }
      }, 200);
    } catch (err: any) {
      const msg =
        err?.name === 'NotAllowedError'
          ? 'Microphone access denied. Please enable it in your browser settings.'
          : err?.name === 'NotFoundError'
            ? 'No microphone found. Please connect a microphone.'
            : `Could not start recording: ${err?.message ?? 'unknown error'}`;
      setError(msg);
      cleanup();
      setState('idle');
    }
  }, [audioUrl, cleanup, updateWaveform]);

  const stop = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  const reset = useCallback(() => {
    cleanup();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    setElapsed(0);
    setWaveform(new Uint8Array(0));
    setError(null);
    setState('idle');
  }, [audioUrl, cleanup]);

  return {
    state,
    elapsed,
    waveform,
    audioBlob,
    audioUrl,
    duration,
    start,
    stop,
    reset,
    error,
  };
}
