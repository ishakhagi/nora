import { Button } from "@/components/ui/button";
import { History, LoaderCircle, Mic, Settings, Square } from "lucide-react";
import { Link } from "react-router-dom";
import logoWhiteUrl from "../../../assets/logo-white.png";

type RecorderControlsProps = {
  audioLevel: number;
  copied: boolean;
  elapsedMs: number;
  error: string | null;
  isRecording: boolean;
  isTranscribing: boolean;
  onToggleRecording: () => void;
};

const bars = Array.from({ length: 30 }, (_, index) => index);

function formatElapsed(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function RecorderControls({
  audioLevel,
  copied,
  elapsedMs,
  error,
  isRecording,
  isTranscribing,
  onToggleRecording,
}: RecorderControlsProps) {
  const statusText = isRecording
    ? "Aufnahme"
    : isTranscribing
      ? "Transkription"
      : error
        ? "Fehler"
        : copied
          ? "Kopiert"
          : "Bereit";

  return (
    <div className="window-drag flex h-screen min-h-[118px] w-screen flex-col overflow-hidden bg-background text-foreground">
      <header className="window-drag relative flex h-11 shrink-0 items-center border-b border-black bg-black px-2 pl-20 pr-16">
        <div className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center">
          <img
            src={logoWhiteUrl}
            alt="nora"
            className="h-6 w-auto select-none"
            draggable={false}
          />
        </div>

        <Button
          asChild
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute right-10 top-2 text-white/85 hover:bg-white/10 hover:text-white"
          title="Einstellungen"
          aria-label="Einstellungen anzeigen"
        >
          <Link
            to="/settings"
            onClick={() => void window.backend.window.setMode("settings")}
          >
            <Settings />
          </Link>
        </Button>

        <Button
          asChild
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute right-2 top-2 text-white/85 hover:bg-white/10 hover:text-white"
          title="History"
          aria-label="History anzeigen"
        >
          <Link
            to="/history"
            onClick={() => void window.backend.window.setMode("history")}
          >
            <History />
          </Link>
        </Button>
      </header>

      <section className="flex min-h-0 flex-1 items-center gap-2 px-2 py-1">
        <div className="flex w-12 shrink-0 flex-col items-center gap-1.5">
          <button
            type="button"
            title={isRecording ? "Aufnahme stoppen" : "Aufnahme starten"}
            aria-label={isRecording ? "Aufnahme stoppen" : "Aufnahme starten"}
            disabled={isTranscribing}
            onClick={onToggleRecording}
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-black shadow-sm transition-all duration-150 disabled:opacity-60 ${
              isRecording ? "bg-red-500" : "bg-primary"
            }`}
            style={{
              transform: `scale(${1 + audioLevel * 0.1})`,
              boxShadow: isRecording
                ? `0 0 0 ${Math.round(5 + audioLevel * 12)}px rgb(239 68 68 / 0.12)`
                : undefined,
            }}
          >
            {isTranscribing ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : isRecording ? (
              <Square className="size-4 fill-current" />
            ) : (
              <Mic className="size-4" />
            )}
          </button>

          <div className="font-mono text-base leading-none tracking-normal tabular-nums">
            {formatElapsed(elapsedMs)}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1 pr-6">
          <div
            className="flex h-14 w-full items-center justify-center gap-0.5"
            aria-hidden="true"
          >
            {bars.map((bar) => {
              const distanceFromCenter = Math.abs(bar - (bars.length - 1) / 2);
              const centerWeight = 1 - distanceFromCenter / (bars.length / 2);
              const idleWave = Math.sin(bar * 1.8) * 2;
              const height = isRecording
                ? 6 + audioLevel * (22 + centerWeight * 42) + idleWave
                : 6 + centerWeight * 14;

              return (
                <span
                  key={bar}
                  className={`w-0.5 rounded-full transition-all duration-100 ${
                    isRecording ? "bg-red-500" : "bg-muted-foreground/30"
                  }`}
                  style={{ height: `${Math.max(6, Math.min(52, height))}px` }}
                />
              );
            })}
          </div>

          <p
            className="h-4 truncate text-center text-[11px] text-muted-foreground"
            aria-live="polite"
          >
            {statusText}
          </p>
        </div>
      </section>

      {error && (
        <p
          className="absolute inset-x-3 bottom-2 truncate text-center text-[11px] text-destructive"
          title={error}
        >
          {error}
        </p>
      )}
    </div>
  );
}
