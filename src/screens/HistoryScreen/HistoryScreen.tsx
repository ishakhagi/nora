import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { Check, Clipboard, History, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { TranscriptionHistoryItem } from "../../../shared/ipc";
import { backend } from "../../lib/backend";

const historyDateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function formatHistoryDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return historyDateFormatter.format(date);
}

const HistoryScreen = () => {
  const [items, setItems] = useState<TranscriptionHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);

  useEffect(() => {
    void backend.window.setMode("history");
    void loadHistory();
  }, []);

  async function loadHistory() {
    try {
      setItems(await backend.history.getItems());
      setError(null);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    }
  }

  async function copyItem(item: TranscriptionHistoryItem) {
    try {
      await backend.clipboard.writeText(item.text);
      setCopiedItemId(item.id);
      setError(null);
    } catch (copyError) {
      setError(getErrorMessage(copyError));
    }
  }

  return (
    <div className="flex h-screen min-h-[260px] w-screen flex-col overflow-hidden bg-background text-foreground">
      <header className="window-drag relative flex h-11 shrink-0 items-center border-b px-2 pl-20 pr-10">
        <div className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 text-sm font-medium">
          <History className="size-4 shrink-0" />
          <span className="truncate">Historie</span>
        </div>
        <Button
          asChild
          variant="ghost"
          size="icon-sm"
          className="absolute right-2 top-2"
          title="Schliessen"
        >
          <Link
            to="/"
            aria-label="History schliessen"
            onClick={() => void backend.window.setMode("recorder")}
          >
            <X />
          </Link>
        </Button>
      </header>

      <main className="flex-1 overflow-y-auto p-2">
        {items.length === 0 ? (
          <p className="px-2 py-10 text-center text-xs text-muted-foreground">
            Noch leer
          </p>
        ) : (
          <div className="space-y-1">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                title="In Zwischenablage kopieren"
                className="w-full rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted"
                onClick={() => void copyItem(item)}
              >
                <span className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                  <span>{formatHistoryDate(item.createdAt)}</span>
                  {copiedItemId === item.id ? (
                    <Check className="size-3" />
                  ) : (
                    <Clipboard className="size-3" />
                  )}
                </span>
                <span className="mt-0.5 block max-h-12 overflow-hidden break-words text-xs leading-4">
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        )}
      </main>

      {error && (
        <p
          className="shrink-0 truncate border-t px-3 py-1.5 text-center text-[11px] text-destructive"
          title={error}
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default HistoryScreen;
