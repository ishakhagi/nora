export type AppInfo = {
  appName: string;
  appVersion: string;
  platform: string;
  versions: {
    chrome: string;
    electron: string;
    node: string;
  };
};

export type TranscriptionRequest = {
  audio: ArrayBuffer | Uint8Array;
  mimeType: string;
  fileName: string;
};

export type TranscriptionHistoryItem = {
  id: string;
  text: string;
  createdAt: string;
};

export type RewriteStyle =
  | "auto"
  | "professional"
  | "friendly"
  | "creative"
  | "casual"
  | "youthful"
  | "concise";

export type AppSettings = {
  rewriteStyle: RewriteStyle;
  applySpeechCommands: boolean;
  autoPaste: boolean;
  dictionaryTerms: string[];
  hasCustomApiKey: boolean;
};

export type SettingsUpdate = Partial<
  Pick<
    AppSettings,
    "rewriteStyle" | "applySpeechCommands" | "autoPaste" | "dictionaryTerms"
  >
>;

export type WindowMode = "recorder" | "history" | "settings";

export type BackendApi = {
  app: {
    getInfo: () => Promise<AppInfo>;
  };
  transcription: {
    transcribe: (request: TranscriptionRequest) => Promise<string>;
  };
  history: {
    getItems: () => Promise<TranscriptionHistoryItem[]>;
  };
  clipboard: {
    writeText: (text: string) => Promise<void>;
  };
  automation: {
    clearPasteTarget: () => Promise<void>;
  };
  settings: {
    get: () => Promise<AppSettings>;
    update: (settings: SettingsUpdate) => Promise<AppSettings>;
    saveApiKey: (apiKey: string) => Promise<AppSettings>;
    clearApiKey: () => Promise<AppSettings>;
  };
  window: {
    setMode: (mode: WindowMode) => Promise<void>;
    onStartRecording: (callback: () => void) => () => void;
  };
};

export const ipcChannels = {
  app: {
    getInfo: "app:get-info",
  },
  transcription: {
    transcribe: "transcription:transcribe",
  },
  history: {
    getItems: "history:get-items",
  },
  clipboard: {
    writeText: "clipboard:write-text",
  },
  automation: {
    clearPasteTarget: "automation:clear-paste-target",
  },
  settings: {
    get: "settings:get",
    update: "settings:update",
    saveApiKey: "settings:save-api-key",
    clearApiKey: "settings:clear-api-key",
  },
  window: {
    setMode: "window:set-mode",
    startRecording: "window:start-recording",
  },
} as const;
