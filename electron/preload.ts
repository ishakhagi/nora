import { contextBridge, ipcRenderer } from "electron";
import {
  ipcChannels,
  type SettingsUpdate,
  type BackendApi,
  type TranscriptionRequest,
  type WindowMode,
} from "../shared/ipc";

const backend: BackendApi = {
  app: {
    getInfo: () => ipcRenderer.invoke(ipcChannels.app.getInfo),
  },
  transcription: {
    transcribe: (request: TranscriptionRequest) =>
      ipcRenderer.invoke(ipcChannels.transcription.transcribe, request),
  },
  history: {
    getItems: () => ipcRenderer.invoke(ipcChannels.history.getItems),
  },
  clipboard: {
    writeText: (text: string) =>
      ipcRenderer.invoke(ipcChannels.clipboard.writeText, text),
  },
  automation: {
    clearPasteTarget: () =>
      ipcRenderer.invoke(ipcChannels.automation.clearPasteTarget),
  },
  settings: {
    get: () => ipcRenderer.invoke(ipcChannels.settings.get),
    update: (settings: SettingsUpdate) =>
      ipcRenderer.invoke(ipcChannels.settings.update, settings),
    saveApiKey: (apiKey: string) =>
      ipcRenderer.invoke(ipcChannels.settings.saveApiKey, apiKey),
    clearApiKey: () => ipcRenderer.invoke(ipcChannels.settings.clearApiKey),
  },
  window: {
    setMode: (mode: WindowMode) =>
      ipcRenderer.invoke(ipcChannels.window.setMode, mode),
    onStartRecording: (callback: () => void) => {
      const listener = () => callback();

      ipcRenderer.on(ipcChannels.window.startRecording, listener);

      return () => {
        ipcRenderer.removeListener(ipcChannels.window.startRecording, listener);
      };
    },
  },
};

contextBridge.exposeInMainWorld("backend", backend);
