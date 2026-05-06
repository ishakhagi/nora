import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { app } from "electron";
import type { TranscriptionHistoryItem } from "../../shared/ipc";

type HistoryFile = {
  items?: unknown;
};

const historyLimit = 30;

export class HistoryService {
  async addItem(text: string): Promise<TranscriptionHistoryItem> {
    const history = await this.getItems();
    const item: TranscriptionHistoryItem = {
      id: randomUUID(),
      text,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [item, ...history].slice(0, historyLimit);

    await this.writeItems(nextHistory);

    return item;
  }

  async getItems(): Promise<TranscriptionHistoryItem[]> {
    try {
      const raw = await readFile(this.getHistoryPath(), "utf8");
      const parsed = JSON.parse(raw) as HistoryFile;

      if (!Array.isArray(parsed.items)) {
        return [];
      }

      return parsed.items
        .filter(this.isHistoryItem)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, historyLimit);
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return [];
      }

      throw error;
    }
  }

  private async writeItems(items: TranscriptionHistoryItem[]): Promise<void> {
    const historyPath = this.getHistoryPath();

    await mkdir(path.dirname(historyPath), { recursive: true });
    await writeFile(historyPath, `${JSON.stringify({ items }, null, 2)}\n`);
  }

  private getHistoryPath(): string {
    return path.join(app.getPath("userData"), "transcription-history.json");
  }

  private isHistoryItem(item: unknown): item is TranscriptionHistoryItem {
    if (!item || typeof item !== "object") {
      return false;
    }

    const candidate = item as Partial<TranscriptionHistoryItem>;

    return (
      typeof candidate.id === "string" &&
      typeof candidate.text === "string" &&
      typeof candidate.createdAt === "string"
    );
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
