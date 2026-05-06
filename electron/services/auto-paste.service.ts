import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { app, systemPreferences } from "electron";

const execFileAsync = promisify(execFile);

type PasteTarget = {
  bundleId: string;
  appName: string;
};

export class AutoPasteService {
  private pasteTarget: PasteTarget | null = null;

  async captureTargetApp(): Promise<void> {
    if (process.platform !== "darwin") {
      this.pasteTarget = null;
      return;
    }

    if (!systemPreferences.isTrustedAccessibilityClient(true)) {
      this.pasteTarget = null;
      return;
    }

    try {
      const { stdout } = await execFileAsync("osascript", [
        "-e",
        [
          'tell application "System Events"',
          "set frontApp to first application process whose frontmost is true",
          "set appName to name of frontApp",
          "set bundleId to bundle identifier of frontApp",
          'return appName & "\\n" & bundleId',
          "end tell",
        ].join("\n"),
      ]);
      const [appName, bundleId] = stdout.trim().split("\n");
      const appNameKey = appName.toLowerCase();
      const ownAppNames = new Set(["nora", "electron", app.getName().toLowerCase()]);

      if (ownAppNames.has(appNameKey)) {
        return;
      }

      if (!appName || !bundleId) {
        this.pasteTarget = null;
        return;
      }

      this.pasteTarget = { appName, bundleId };
    } catch {
      this.pasteTarget = null;
    }
  }

  async pasteIntoTarget(): Promise<void> {
    if (process.platform !== "darwin" || !this.pasteTarget) {
      return;
    }

    if (!systemPreferences.isTrustedAccessibilityClient(true)) {
      return;
    }

    const target = this.pasteTarget;
    this.pasteTarget = null;

    await execFileAsync("osascript", [
      "-e",
      [
        `tell application id "${target.bundleId}" to activate`,
        "delay 0.12",
        'tell application "System Events" to keystroke "v" using command down',
      ].join("\n"),
    ]);
  }

  clearTarget(): void {
    this.pasteTarget = null;
  }
}
