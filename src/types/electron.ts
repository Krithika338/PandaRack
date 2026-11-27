export interface ElectronBridgeAPI {
  isElectron: boolean;
  getAlwaysOnTop: () => Promise<boolean>;
  toggleAlwaysOnTop: () => Promise<boolean>;
  minimize: () => void;
  close: () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronBridgeAPI;
  }
}

export {};
