import { toFile } from "openai";
import type { TranscriptionRequest } from "../../shared/ipc";
import { createOpenAiClient } from "./openai-client";
import { SettingsService } from "./settings.service";

export class TranscriptionService {
  constructor(private readonly settings: SettingsService) {}

  async transcribe(request: TranscriptionRequest): Promise<string> {
    const model =
      process.env.OPENAI_TRANSCRIPTION_MODEL ?? "gpt-4o-mini-transcribe";
    const client = createOpenAiClient(await this.settings.getOpenAiApiKey());
    const audio = this.toBuffer(request.audio);
    const file = await toFile(audio, request.fileName || "recording.webm", {
      type: request.mimeType || "audio/webm",
    });

    return client.audio.transcriptions.create({
      model,
      file,
      response_format: "text",
    });
  }

  private toBuffer(audio: TranscriptionRequest["audio"]): Buffer {
    if (audio instanceof ArrayBuffer) {
      return Buffer.from(audio);
    }

    if (ArrayBuffer.isView(audio)) {
      return Buffer.from(audio.buffer, audio.byteOffset, audio.byteLength);
    }

    throw new Error("Unsupported audio payload.");
  }
}
