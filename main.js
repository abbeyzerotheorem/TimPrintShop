const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const isDev = process.env.NODE_ENV === 'development';

// Disable GPU/disk cache to avoid access-denied errors on Windows 7
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('disable-gpu-disk-cache');
app.commandLine.appendSwitch('disable-disk-cache');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1300,
    height: 900,
    minWidth: 900,
    minHeight: 640,
    title: 'Tim Print Shop | Studio',
    autoHideMenuBar: true,
    show: false, // hide until ready to avoid flicker
    backgroundColor: '#f1f5f9',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    },
    icon: path.join(__dirname, 'logo.png')
  });

  Menu.setApplicationMenu(null);
  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (isDev) {
      mainWindow.webContents.openDevTools();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.on('app-quit', () => {
  app.quit();
});

ipcMain.handle('save-file', async (event, opts) => {
  const defaultName = String((opts && opts.defaultName) || 'download').replace(/[\\/:*?"<>|]/g, '_');
  const ext = path.extname(defaultName).slice(1).toLowerCase();
  const filters = ext ? [{ name: ext.toUpperCase() + ' file', extensions: [ext] }] : [];
  const win = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(win, {
    defaultPath: defaultName,
    filters
  });
  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }
  const data = Buffer.from(String((opts && opts.base64) || ''), 'base64');
  fs.writeFileSync(result.filePath, data);
  return { canceled: false, filePath: result.filePath };
});

