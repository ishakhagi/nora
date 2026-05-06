import type { BackendApi } from "../../shared/ipc";

export function getBackend(): BackendApi {
  if (!window.backend) {
    throw new Error("Electron backend bridge is not available.");
  }

  return window.backend;
}

export const backend = getBackend();
