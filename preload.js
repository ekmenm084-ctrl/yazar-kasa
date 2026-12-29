const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kasaAPI', {
  loadState: () => ipcRenderer.invoke('data:load'),
  saveState: (state) => ipcRenderer.invoke('data:save', state),
  toggleFullscreen: () => ipcRenderer.invoke('window:toggleFullscreen'),
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  pickImage: () => ipcRenderer.invoke('dialog:pickImage'),
  saveCsv: (payload) => ipcRenderer.invoke('dialog:saveCsv', payload)
});
