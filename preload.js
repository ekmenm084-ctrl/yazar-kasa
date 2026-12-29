const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kasaAPI', {
  loadState: () => ipcRenderer.invoke('data:load'),
  saveState: (state) => ipcRenderer.invoke('data:save', state),
  toggleFullscreen: () => ipcRenderer.invoke('window:toggleFullscreen'),
  setFullscreen: (flag) => ipcRenderer.invoke('window:setFullscreen', flag),
  setTitle: (title) => ipcRenderer.invoke('window:setTitle', title),
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  openDataFolder: () => ipcRenderer.invoke('shell:openDataFolder'),
  pickImage: () => ipcRenderer.invoke('dialog:pickImage'),
  saveCsv: (payload) => ipcRenderer.invoke('dialog:saveCsv', payload),
  exportBackup: (payload) => ipcRenderer.invoke('dialog:exportBackup', payload),
  importBackup: () => ipcRenderer.invoke('dialog:importBackup'),
  listPrinters: () => ipcRenderer.invoke('printer:list'),
  printReceipt: (payload) => ipcRenderer.invoke('printer:printHtml', payload)
});
