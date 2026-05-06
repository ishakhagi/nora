import { BrowserWindow, clipboard, ipcMain } from "electron";
import {
  ipcChannels,
  type SettingsUpdate,
  type TranscriptionRequest,
  type WindowMode,
} from "../../shared/ipc";
import { getAppInfo } from "../services/app-service";
import { AutoPasteService } from "../services/auto-paste.service";
import { HistoryService } from "../services/history.service";
import { SettingsService } from "../services/settings.service";
import { TextRefinementService } from "../services/text-refinement.service";
import { TranscriptionService } from "../services/transcription.service";

type Services = {
  transcription: TranscriptionService;
  textRefinement: TextRefinementService;
  history: HistoryService;
  settings: SettingsService;
  autoPaste: AutoPasteService;
};

const windowModes: Record<WindowMode, { width: number; height: number }> = {
  recorder: {
    width: 300,
    height: 128,
  },
  history: {
    width: 440,
    height: 520,
  },
  settings: {
    width: 680,
    height: 560,
  },
};

export function registerIpcHandlers(services: Services): void {
  ipcMain.handle(ipcChannels.app.getInfo, () => getAppInfo());
  ipcMain.handle(
    ipcChannels.transcription.transcribe,
    async (_event, request: TranscriptionRequest) => {
      const rawText = await services.transcription.transcribe(request);
      const text = await services.textRefinement.refine(rawText);

      if (text.trim().length > 0) {
        const settings = await services.settings.getSettings();

        clipboard.writeText(text);
        await services.history.addItem(text);

        if (settings.autoPaste) {
          await services.autoPaste.pasteIntoTarget();
        } else {
          services.autoPaste.clearTarget();
        }
      }

      return text;
    },
  );
  ipcMain.handle(ipcChannels.history.getItems, () => services.history.getItems());
  ipcMain.handle(ipcChannels.clipboard.writeText, (_event, text: string) =>
    clipboard.writeText(text),
  );
  ipcMain.handle(ipcChannels.automation.clearPasteTarget, () => {
    services.autoPaste.clearTarget();
  });
  ipcMain.handle(ipcChannels.settings.get, () => services.settings.getSettings());
  ipcMain.handle(ipcChannels.settings.update, (_event, settings: SettingsUpdate) =>
    services.settings.updateSettings(settings),
  );
  ipcMain.handle(ipcChannels.settings.saveApiKey, (_event, apiKey: string) =>
    services.settings.saveApiKey(apiKey),
  );
  ipcMain.handle(ipcChannels.settings.clearApiKey, () =>
    services.settings.clearApiKey(),
  );
  ipcMain.handle(ipcChannels.window.setMode, (event, mode: WindowMode) => {
    const browserWindow = BrowserWindow.fromWebContents(event.sender);
    const size = windowModes[mode];

    if (!browserWindow || !size) {
      return;
    }

    browserWindow.setResizable(true);
    browserWindow.setMinimumSize(1, 1);
    browserWindow.setMaximumSize(10000, 10000);
    browserWindow.setContentSize(size.width, size.height, true);
    browserWindow.setBounds(
      {
        width: size.width,
        height: size.height,
      },
      false,
    );
    browserWindow.setMinimumSize(size.width, size.height);
    browserWindow.setMaximumSize(size.width, size.height);
    browserWindow.setResizable(false);
  });
}
