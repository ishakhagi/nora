import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { app, safeStorage } from "electron";
import type { AppSettings, RewriteStyle, SettingsUpdate } from "../../shared/ipc";

type SettingsFile = {
  rewriteStyle?: unknown;
  applySpeechCommands?: unknown;
  autoPaste?: unknown;
  dictionaryTerms?: unknown;
  encryptedApiKey?: unknown;
};

const rewriteStyles = new Set<RewriteStyle>([
  "auto",
  "professional",
  "friendly",
  "creative",
  "casual",
  "youthful",
  "concise",
]);

const defaultSettings: AppSettings = {
  rewriteStyle: "auto",
  applySpeechCommands: true,
  autoPaste: false,
  dictionaryTerms: [],
  hasCustomApiKey: false,
};

export class SettingsService {
  async getSettings(): Promise<AppSettings> {
    const file = await this.readSettingsFile();

    return this.toPublicSettings(file);
  }

  async updateSettings(update: SettingsUpdate): Promise<AppSettings> {
    const file = await this.readSettingsFile();
    const nextFile: SettingsFile = {
      ...file,
      rewriteStyle: this.isRewriteStyle(update.rewriteStyle)
        ? update.rewriteStyle
        : file.rewriteStyle,
      applySpeechCommands:
        typeof update.applySpeechCommands === "boolean"
          ? update.applySpeechCommands
          : file.applySpeechCommands,
      autoPaste:
        typeof update.autoPaste === "boolean"
          ? update.autoPaste
          : file.autoPaste,
      dictionaryTerms: Array.isArray(update.dictionaryTerms)
        ? this.normalizeDictionaryTerms(update.dictionaryTerms)
        : file.dictionaryTerms,
    };

    await this.writeSettingsFile(nextFile);

    return this.toPublicSettings(nextFile);
  }

  async saveApiKey(apiKey: string): Promise<AppSettings> {
    const trimmedApiKey = apiKey.trim();

    if (!trimmedApiKey) {
      throw new Error("API key cannot be empty.");
    }

    if (!safeStorage.isEncryptionAvailable()) {
      throw new Error("Secure API key storage is not available.");
    }

    const file = await this.readSettingsFile();
    const encryptedApiKey = safeStorage
      .encryptString(trimmedApiKey)
      .toString("base64");
    const nextFile: SettingsFile = {
      ...file,
      encryptedApiKey,
    };

    await this.writeSettingsFile(nextFile);

    return this.toPublicSettings(nextFile);
  }

  async clearApiKey(): Promise<AppSettings> {
    const file = await this.readSettingsFile();
    const { encryptedApiKey: _encryptedApiKey, ...nextFile } = file;

    await this.writeSettingsFile(nextFile);

    return this.toPublicSettings(nextFile);
  }

  async getOpenAiApiKey(): Promise<string> {
    const file = await this.readSettingsFile();

    if (typeof file.encryptedApiKey === "string" && file.encryptedApiKey) {
      return safeStorage.decryptString(Buffer.from(file.encryptedApiKey, "base64"));
    }

    const envApiKey = process.env.OPENAI_API_KEY;

    if (!envApiKey) {
      throw new Error("OPENAI_API_KEY is not configured.");
    }

    return envApiKey;
  }

  private async readSettingsFile(): Promise<SettingsFile> {
    try {
      const raw = await readFile(this.getSettingsPath(), "utf8");
      const parsed = JSON.parse(raw) as SettingsFile;

      if (!parsed || typeof parsed !== "object") {
        return {};
      }

      return parsed;
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return {};
      }

      throw error;
    }
  }

  private async writeSettingsFile(settings: SettingsFile): Promise<void> {
    const settingsPath = this.getSettingsPath();

    await mkdir(path.dirname(settingsPath), { recursive: true });
    await writeFile(settingsPath, `${JSON.stringify(settings, null, 2)}\n`);
  }

  private getSettingsPath(): string {
    return path.join(app.getPath("userData"), "settings.json");
  }

  private toPublicSettings(file: SettingsFile): AppSettings {
    return {
      rewriteStyle: this.isRewriteStyle(file.rewriteStyle)
        ? file.rewriteStyle
        : defaultSettings.rewriteStyle,
      applySpeechCommands:
        typeof file.applySpeechCommands === "boolean"
          ? file.applySpeechCommands
          : defaultSettings.applySpeechCommands,
      autoPaste:
        typeof file.autoPaste === "boolean"
          ? file.autoPaste
          : defaultSettings.autoPaste,
      dictionaryTerms: Array.isArray(file.dictionaryTerms)
        ? this.normalizeDictionaryTerms(file.dictionaryTerms)
        : defaultSettings.dictionaryTerms,
      hasCustomApiKey:
        typeof file.encryptedApiKey === "string" && file.encryptedApiKey.length > 0,
    };
  }

  private normalizeDictionaryTerms(terms: unknown[]): string[] {
    return Array.from(
      new Set(
        terms
          .filter((term): term is string => typeof term === "string")
          .map((term) => term.trim())
          .filter(Boolean),
      ),
    ).slice(0, 200);
  }

  private isRewriteStyle(value: unknown): value is RewriteStyle {
    return typeof value === "string" && rewriteStyles.has(value as RewriteStyle);
  }

  private isNotFoundError(error: unknown): boolean {
    return (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === "ENOENT"
    );
  }
}
