import path from "node:path";
import { app, BrowserWindow, globalShortcut, nativeImage } from "electron";
import { ipcChannels } from "../shared/ipc";
import { registerIpcHandlers } from "./ipc/register-handlers";
import { AutoPasteService } from "./services/auto-paste.service";
import { HistoryService } from "./services/history.service";
import { SettingsService } from "./services/settings.service";
import { TextRefinementService } from "./services/text-refinement.service";
import { TranscriptionService } from "./services/transcription.service";

const devServerUrl = process.env.ELECTRON_RENDERER_URL;
const appName = "nora";
let mainWindow: BrowserWindow | null = null;
const settings = new SettingsService();
const autoPaste = new AutoPasteService();

app.setName(appName);

function getAssetPath(fileName: string): string {
  return path.join(app.getAppPath(), "assets", fileName);
}

function createWindow(): BrowserWindow {
  const browserWindow = new BrowserWindow({
    width: 300,
    height: 128,
    minWidth: 300,
    minHeight: 128,
    useContentSize: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    title: appName,
    icon: getAssetPath("icon-logo.png"),
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 8, y: 8 },
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (devServerUrl) {
    browserWindow.loadURL(devServerUrl);
  } else {
    browserWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }

  browserWindow.on("closed", () => {
    if (mainWindow === browserWindow) {
      mainWindow = null;
    }
  });

  return browserWindow;
}

async function focusAndStartRecording(): Promise<void> {
  const currentSettings = await settings.getSettings();

  if (currentSettings.autoPaste) {
    await autoPaste.captureTargetApp();
  } else {
    autoPaste.clearTarget();
  }

  if (!mainWindow) {
    mainWindow = createWindow();
  }

  const targetWindow = mainWindow;
  const sendStartRecording = () => {
    targetWindow.webContents.send(ipcChannels.window.startRecording);
  };

  if (targetWindow.isMinimized()) {
    targetWindow.restore();
  }

  targetWindow.show();
  targetWindow.focus();

  if (targetWindow.webContents.isLoading()) {
    targetWindow.webContents.once("did-finish-load", () => {
      setTimeout(sendStartRecording, 250);
    });
    return;
  }

  sendStartRecording();
}

app.whenReady().then(() => {
  if (process.platform === "darwin") {
    app.dock?.setIcon(nativeImage.createFromPath(getAssetPath("icon-logo.png")));
  }

  registerIpcHandlers({
    transcription: new TranscriptionService(settings),
    textRefinement: new TextRefinementService(settings),
    history: new HistoryService(),
    settings,
    autoPaste,
  });

  mainWindow = createWindow();

  const shortcutRegistered = globalShortcut.register("Control+U", () => {
    void focusAndStartRecording();
  });

  if (!shortcutRegistered) {
    console.warn("Failed to register global shortcut Control+U.");
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  globalShortcut.unregisterAll();
  console.log("Cleaning up resources...");
});
