import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/errors";
import { backend } from "../../lib/backend";
import { RecorderControls } from "./RecorderControls";
import { type RecordedAudio, useAudioRecorder } from "./useAudioRecorder";

const ChatScreen = () => {
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState<string | null>(
    null,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void backend.window.setMode("recorder");
  }, []);

  const transcribeRecording = useCallback(async (recording: RecordedAudio) => {
    setIsTranscribing(true);
    setTranscriptionError(null);

    try {
      const transcript = await backend.transcription.transcribe({
        audio: await recording.blob.arrayBuffer(),
        mimeType: recording.mimeType,
        fileName: recording.fileName,
      });

      console.log("Transkription:", transcript);
      setCopied(transcript.trim().length > 0);
    } catch (error) {
      setTranscriptionError(getErrorMessage(error));
    } finally {
      setIsTranscribing(false);
    }
  }, []);

  const recorder = useAudioRecorder({
    onRecordingReady: transcribeRecording,
  });

  useEffect(() => {
    const toggleRecordingFromShortcut = () => {
      if (isTranscribing) {
        return;
      }

      if (recorder.isRecording) {
        recorder.stopRecording();
        return;
      }

      setCopied(false);
      setTranscriptionError(null);
      void recorder.startRecording();
    };

    window.addEventListener("nora:start-recording", toggleRecordingFromShortcut);

    return () => {
      window.removeEventListener(
        "nora:start-recording",
        toggleRecordingFromShortcut,
      );
    };
  }, [isTranscribing, recorder]);

  function toggleRecording() {
    if (recorder.isRecording) {
      recorder.stopRecording();
      return;
    }

    setCopied(false);
    setTranscriptionError(null);
    void backend.automation.clearPasteTarget();
    void recorder.startRecording();
  }

  return (
    <RecorderControls
      audioLevel={recorder.audioLevel}
      copied={copied}
      elapsedMs={recorder.elapsedMs}
      error={transcriptionError ?? recorder.error}
      isRecording={recorder.isRecording}
      isTranscribing={isTranscribing}
      onToggleRecording={toggleRecording}
    />
  );
};

export default ChatScreen;
