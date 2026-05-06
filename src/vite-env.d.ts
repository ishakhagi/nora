import type { BackendApi } from "../shared/ipc";

declare global {
  interface Window {
    backend: BackendApi;
  }
}

export {};
