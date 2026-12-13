const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  quit: () => ipcRenderer.send('app-quit'),
  saveFile: (opts) => ipcRenderer.invoke('save-file', opts),
  platform: process.platform
});
