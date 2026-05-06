import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/errors";
import {
  BookOpen,
  Check,
  KeyRound,
  MessageSquareText,
  Settings,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type {
  AppSettings,
  RewriteStyle,
  SettingsUpdate,
} from "../../../shared/ipc";
import { backend } from "../../lib/backend";

type SettingsSection =
  | "writing"
  | "automation"
  | "dictionary"
  | "commands"
  | "account";

const rewriteStyleOptions: Array<{
  value: RewriteStyle;
  label: string;
  description: string;
}> = [
  {
    value: "auto",
    label: "Standard",
    description: "Erkennt Stil und Format automatisch.",
  },
  {
    value: "professional",
    label: "Professionell",
    description: "Klar, souverän und geeignet für Arbeit.",
  },
  {
    value: "friendly",
    label: "Freundlich",
    description: "Warm, natürlich und gut lesbar.",
  },
  {
    value: "creative",
    label: "Kreativ",
    description: "Lebendiger und ausdrucksstärker.",
  },
  {
    value: "casual",
    label: "Locker",
    description: "Direkt und alltagstauglich.",
  },
  {
    value: "youthful",
    label: "Jugendlich",
    description: "Modern und unkompliziert.",
  },
  {
    value: "concise",
    label: "Kurz & klar",
    description: "Praezise, knapp und ohne Wiederholungen.",
  },
];

const sections: Array<{
  id: SettingsSection;
  label: string;
  icon: typeof SlidersHorizontal;
}> = [
  { id: "writing", label: "Text", icon: SlidersHorizontal },
  { id: "automation", label: "Automation", icon: Zap },
  { id: "dictionary", label: "Wörterbuch", icon: BookOpen },
  { id: "commands", label: "Befehle", icon: MessageSquareText },
  { id: "account", label: "API", icon: KeyRound },
];

const SettingsScreen = () => {
  const [activeSection, setActiveSection] =
    useState<SettingsSection>("writing");
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [dictionaryText, setDictionaryText] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void backend.window.setMode("settings");
    void loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const loadedSettings = await backend.settings.get();

      setSettings(loadedSettings);
      setDictionaryText(loadedSettings.dictionaryTerms.join("\n"));
      setError(null);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    }
  }

  async function updateSettings(update: SettingsUpdate) {
    try {
      const updatedSettings = await backend.settings.update(update);

      setSettings(updatedSettings);
      if (update.dictionaryTerms) {
        setDictionaryText(updatedSettings.dictionaryTerms.join("\n"));
      }
      setStatus("Gespeichert");
      setError(null);
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    }
  }

  async function saveApiKey() {
    try {
      setSettings(await backend.settings.saveApiKey(apiKey));
      setApiKey("");
      setStatus("API-Key gespeichert");
      setError(null);
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  }

  async function clearApiKey() {
    try {
      setSettings(await backend.settings.clearApiKey());
      setApiKey("");
      setStatus("API-Key entfernt");
      setError(null);
    } catch (clearError) {
      setError(getErrorMessage(clearError));
    }
  }

  async function saveDictionary() {
    const terms = dictionaryText
      .split(/\n|,/)
      .map((term) => term.trim())
      .filter(Boolean);

    await updateSettings({ dictionaryTerms: terms });
  }

  const selectedStyle =
    rewriteStyleOptions.find(
      (option) => option.value === settings?.rewriteStyle,
    ) ?? rewriteStyleOptions[0];

  return (
    <div className="flex h-screen min-h-[420px] w-screen flex-col overflow-hidden bg-background text-foreground">
      <header className="window-drag relative flex h-11 shrink-0 items-center border-b px-2 pl-20 pr-10">
        <div className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 text-sm font-medium">
          <Settings className="size-4 shrink-0" />
          <span className="truncate">Einstellungen</span>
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
            aria-label="Einstellungen schliessen"
            onClick={() => void backend.window.setMode("recorder")}
          >
            <X />
          </Link>
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav className="w-32 shrink-0 border-r bg-muted/25 p-2">
          <div className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  className={`flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs transition-colors ${
                    isActive
                      ? "bg-background font-medium shadow-sm"
                      : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
                  }`}
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon className="size-3.5" />
                  <span className="truncate">{section.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <main className="min-w-0 flex-1 overflow-y-auto p-4">
          {activeSection === "writing" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold">Textstil</h2>
                <p className="mt-1 text-xs leading-4 text-muted-foreground">
                  Steuert, wie Nora das Rohtranskript final umschreibt.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {rewriteStyleOptions.map((option) => {
                  const isSelected = settings?.rewriteStyle === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={!settings}
                      className={`min-h-20 rounded-lg border p-2 text-left transition-colors ${
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/60"
                      } disabled:opacity-60`}
                      onClick={() =>
                        void updateSettings({ rewriteStyle: option.value })
                      }
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium">
                          {option.label}
                        </span>
                        {isSelected && <Check className="size-3.5" />}
                      </span>
                      <span className="mt-1 block text-[11px] leading-4 text-muted-foreground">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="rounded-lg border bg-muted/30 px-3 py-2 text-xs leading-4 text-muted-foreground">
                Aktiv: {selectedStyle.label}. Format-Hinweise im Gesprochenen,
                z.B. E-Mail oder Liste, werden weiterhin berücksichtigt.
              </p>
            </section>
          )}

          {activeSection === "commands" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold">Sprachbefehle</h2>
                <p className="mt-1 text-xs leading-4 text-muted-foreground">
                  Nora kann gesprochene Korrekturanweisungen als Bearbeitung
                  verstehen.
                </p>
              </div>

              <label className="flex items-start gap-3 rounded-lg border p-3">
                <input
                  type="checkbox"
                  checked={settings?.applySpeechCommands ?? true}
                  disabled={!settings}
                  className="mt-0.5 size-4 accent-primary"
                  onChange={(event) =>
                    void updateSettings({
                      applySpeechCommands: event.currentTarget.checked,
                    })
                  }
                />
                <span className="space-y-1 text-xs">
                  <span className="block font-medium">
                    Bearbeitungsbefehle anwenden
                  </span>
                  <span className="block leading-4 text-muted-foreground">
                    Beispiele: letzten Satz entfernen, streiche das, mach daraus
                    Stichpunkte.
                  </span>
                </span>
              </label>
            </section>
          )}

          {activeSection === "automation" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold">Automation</h2>
                <p className="mt-1 text-xs leading-4 text-muted-foreground">
                  Steuert, was nach einer fertigen Transkription automatisch
                  passiert.
                </p>
              </div>

              <label className="flex items-start gap-3 rounded-lg border p-3">
                <input
                  type="checkbox"
                  checked={settings?.autoPaste ?? false}
                  disabled={!settings}
                  className="mt-0.5 size-4 accent-primary"
                  onChange={(event) =>
                    void updateSettings({
                      autoPaste: event.currentTarget.checked,
                    })
                  }
                />
                <span className="space-y-1 text-xs">
                  <span className="block font-medium">
                    Automatisch in aktive App einfuegen
                  </span>
                  <span className="block leading-4 text-muted-foreground">
                    Nach der Transkription wird der finale Text kopiert und in
                    die App eingefuegt, die vor Nora aktiv war. macOS kann beim
                    ersten Mal Bedienungshilfen-Zugriff anfragen.
                  </span>
                </span>
              </label>
            </section>
          )}

          {activeSection === "dictionary" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold">Wörterbuch</h2>
                <p className="mt-1 text-xs leading-4 text-muted-foreground">
                  Namen, Firmen, Fachbegriffe oder Abkürzungen, die Nora
                  bevorzugt korrekt schreiben soll.
                </p>
              </div>

              <div className="space-y-2 rounded-lg border p-3">
                <Textarea
                  value={dictionaryText}
                  placeholder={"Nora\nOpenAI\nLeadaro\nCRM"}
                  className="min-h-44 resize-none text-sm"
                  onChange={(event) => setDictionaryText(event.target.value)}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    Ein Begriff pro Zeile oder durch Kommas getrennt.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void saveDictionary()}
                  >
                    Speichern
                  </Button>
                </div>
              </div>
            </section>
          )}

          {activeSection === "account" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold">OpenAI API</h2>
                <p className="mt-1 text-xs leading-4 text-muted-foreground">
                  Eigener Key wird lokal verschlüsselt gespeichert und hat
                  Vorrang vor der Umgebung.
                </p>
              </div>

              <div className="space-y-2 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <KeyRound className="size-3.5" />
                    API-Key
                  </div>
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                    {settings?.hasCustomApiKey ? "Gespeichert" : "Umgebung"}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Input
                    type="password"
                    value={apiKey}
                    placeholder={
                      settings?.hasCustomApiKey ? "Gespeichert" : "sk-..."
                    }
                    className="h-8 text-sm"
                    onChange={(event) => setApiKey(event.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    disabled={apiKey.trim().length === 0}
                    onClick={() => void saveApiKey()}
                  >
                    Speichern
                  </Button>
                </div>

                {settings?.hasCustomApiKey && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => void clearApiKey()}
                  >
                    Key entfernen
                  </Button>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {(status || error) && (
        <p
          className={`shrink-0 truncate border-t px-3 py-1.5 text-center text-[11px] ${
            error ? "text-destructive" : "text-muted-foreground"
          }`}
          title={error ?? status}
        >
          {error ?? status}
        </p>
      )}
    </div>
  );
};

export default SettingsScreen;
