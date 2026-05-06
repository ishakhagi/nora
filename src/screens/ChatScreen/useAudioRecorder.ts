import { useEffect, useRef, useState } from "react";
import { getErrorMessage } from "@/lib/errors";

export type RecordedAudio = {
  blob: Blob;
  mimeType: string;
  fileName: string;
};

type UseAudioRecorderOptions = {
  onRecordingReady: (recording: RecordedAudio) => void | Promise<void>;
};

const recorderMimeTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

function getRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") {
    return undefined;
  }

  return recorderMimeTypes.find((mimeType) =>
    MediaRecorder.isTypeSupported(mimeType),
  );
}

function getFileName(mimeType: string): string {
  if (mimeType.includes("mp4")) {
    return "recording.mp4";
  }

  return "recording.webm";
}

export function useAudioRecorder({
  onRecordingReady,
}: UseAudioRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const shouldProcessRecordingRef = useRef(false);
  const onRecordingReadyRef = useRef(onRecordingReady);

  useEffect(() => {
    onRecordingReadyRef.current = onRecordingReady;
  }, [onRecordingReady]);

  useEffect(() => {
    return () => {
      shouldProcessRecordingRef.current = false;

      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }

      cleanupAudioInput();
    };
  }, []);

  async function startRecording() {
    if (isRecording) {
      return;
    }

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Mikrofonzugriff ist nicht verfügbar.");
      return;
    }

    try {
      setError(null);
      setElapsedMs(0);
      setAudioLevel(0);
      shouldProcessRecordingRef.current = false;

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      const mimeType = getRecorderMimeType();
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );

      chunksRef.current = [];
      mediaStreamRef.current = stream;
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onstop = () => {
        finishRecording(recorder.mimeType || mimeType || "audio/webm");
      };

      startAudioMeter(stream);
      startTimer();
      recorder.start();
      setIsRecording(true);
    } catch (recordingError) {
      cleanupAudioInput();
      setIsRecording(false);
      setError(getErrorMessage(recordingError));
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current?.state !== "recording") {
      return;
    }

    shouldProcessRecordingRef.current = true;
    stopTimer();
    stopAudioMeter();
    setIsRecording(false);
    mediaRecorderRef.current.stop();
  }

  function finishRecording(mimeType: string) {
    const audioBlob = new Blob(chunksRef.current, { type: mimeType });
    const shouldProcess = shouldProcessRecordingRef.current;

    cleanupAudioInput();
    chunksRef.current = [];
    mediaRecorderRef.current = null;
    shouldProcessRecordingRef.current = false;

    if (!shouldProcess) {
      return;
    }

    if (audioBlob.size === 0) {
      setError("Die Aufnahme war leer.");
      return;
    }

    const resolvedMimeType = audioBlob.type || mimeType;

    void onRecordingReadyRef.current({
      blob: audioBlob,
      mimeType: resolvedMimeType,
      fileName: getFileName(resolvedMimeType),
    });
  }

  function startTimer() {
    startedAtRef.current = Date.now();
    timerRef.current = window.setInterval(() => {
      if (startedAtRef.current) {
        setElapsedMs(Date.now() - startedAtRef.current);
      }
    }, 250);
  }

  function stopTimer() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (startedAtRef.current) {
      setElapsedMs(Date.now() - startedAtRef.current);
    }
  }

  function startAudioMeter(stream: MediaStream) {
    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();

    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.75;
    const samples = new Uint8Array(analyser.fftSize);

    source.connect(analyser);

    audioContextRef.current = audioContext;
    sourceRef.current = source;
    analyserRef.current = analyser;

    const tick = () => {
      analyser.getByteTimeDomainData(samples);

      let sum = 0;
      for (const sample of samples) {
        const normalized = (sample - 128) / 128;
        sum += normalized * normalized;
      }

      const rms = Math.sqrt(sum / samples.length);
      setAudioLevel(Math.min(1, rms * 8));
      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    tick();
  }

  function stopAudioMeter() {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    sourceRef.current?.disconnect();
    analyserRef.current?.disconnect();
    sourceRef.current = null;
    analyserRef.current = null;
    setAudioLevel(0);
  }

  function cleanupAudioInput() {
    stopTimer();
    stopAudioMeter();

    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;

    if (audioContextRef.current?.state !== "closed") {
      void audioContextRef.current?.close();
    }
    audioContextRef.current = null;
    startedAtRef.current = null;
  }

  return {
    audioLevel,
    elapsedMs,
    error,
    isRecording,
    startRecording,
    stopRecording,
  };
}
