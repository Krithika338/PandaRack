const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  getAlwaysOnTop: () => ipcRenderer.invoke('pandarack:get-always-on-top'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('pandarack:toggle-always-on-top'),
  minimize: () => ipcRenderer.send('pandarack:minimize'),
  close: () => ipcRenderer.send('pandarack:close'),
});
