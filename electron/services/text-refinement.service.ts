import { createOpenAiClient } from "./openai-client";
import { SettingsService } from "./settings.service";

const refinementInstructions = [
  "Du verwandelst rohe Speech-to-Text-Transkripte in final nutzbaren Text.",
  "Korrigiere Rechtschreibung, Grammatik, Zeichensetzung, Gross-/Kleinschreibung und offensichtliche Transkriptionsfehler.",
  "Verbessere Struktur, Absaetze, Satzfluss und Formatierung.",
  "Erkenne gesprochene Format-Hinweise wie E-Mail, Nachricht, Notiz, Liste, Stichpunkte, Slack oder WhatsApp und formatiere passend.",
  "Entferne reine Meta-Anweisungen wie 'mach daraus eine E-Mail' aus dem Ergebnis.",
  "Wenn kein Format genannt wird, waehle selbst das wahrscheinlich sinnvollste Format.",
  "Behalte Sprache, Ton und Inhalt bei. Erfinde keine Namen, Fakten, Termine, Anreden oder Signaturen.",
  "Gib ausschliesslich den verbesserten finalen Text aus.",
].join(" ");

const rewriteStyleInstructions = {
  auto: "Waehle Stil und Format anhand des Inhalts selbst.",
  professional:
    "Formuliere professionell, klar und souveraen. Geeignet für Arbeit, Kunden und formelle Kommunikation.",
  friendly:
    "Formuliere freundlich, warm und natürlich, ohne übertrieben locker zu werden.",
  creative:
    "Formuliere lebendig, kreativ und ausdrucksstark, ohne den Inhalt zu verfremden.",
  casual: "Formuliere locker, direkt und alltagstauglich.",
  youthful:
    "Formuliere jung, modern und unkompliziert, aber nicht künstlich oder übertrieben.",
  concise:
    "Formuliere kurz, präzise und auf den Punkt. Entferne Wiederholungen und Füllwörter.",
} as const;

export class TextRefinementService {
  constructor(private readonly settings: SettingsService) {}

  async refine(rawText: string): Promise<string> {
    const trimmedText = rawText.trim();

    if (trimmedText.length === 0) {
      return "";
    }

    const settings = await this.settings.getSettings();
    const client = createOpenAiClient(await this.settings.getOpenAiApiKey());
    const model =
      process.env.OPENAI_REFINEMENT_MODEL ??
      process.env.OPENAI_TEXT_MODEL ??
      "gpt-5.2";
    const response = await client.responses.create({
      model,
      instructions: [
        refinementInstructions,
        rewriteStyleInstructions[settings.rewriteStyle],
        this.getDictionaryInstructions(settings.dictionaryTerms),
        settings.applySpeechCommands
          ? "Befolge gesprochene Bearbeitungsbefehle wie 'den letzten Satz entfernen', 'streiche das', 'mach daraus Stichpunkte' oder 'formuliere das als E-Mail'. Entferne diese Befehle aus dem finalen Text."
          : "Ignoriere gesprochene Bearbeitungsbefehle als Steuerbefehle und behandle sie nur als normalen Inhalt.",
      ].join(" "),
      input: trimmedText,
    });
    const refinedText = response.output_text.trim();

    return refinedText.length > 0 ? refinedText : trimmedText;
  }

  private getDictionaryInstructions(dictionaryTerms: string[]): string {
    if (dictionaryTerms.length === 0) {
      return "Es gibt kein benutzerdefiniertes Woerterbuch.";
    }

    return [
      "Bevorzuge diese Schreibweisen für Namen, Marken, Produkte, Fachbegriffe und Abkürzungen:",
      dictionaryTerms.map((term) => `- ${term}`).join("\n"),
      "Wenn ein transkribiertes Wort phonetisch zu einem Wörterbuchbegriff passt, korrigiere es auf die angegebene Schreibweise.",
    ].join("\n");
  }
}
