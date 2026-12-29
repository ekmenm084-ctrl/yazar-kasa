const { app, BrowserWindow, ipcMain, Menu, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const DATA_FILE = () => path.join(app.getPath('userData'), 'kasa-data.json');

let mainWindow = null;

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Veri okuma hatasi:', err);
    return null;
  }
}

function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = filePath + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, filePath);
}

function createWindow() {
  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 1080,
    minHeight: 680,
    backgroundColor: '#b89160',
    title: 'AHLA Kasa',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('data:load', () => {
  return readJsonSafe(DATA_FILE());
});

ipcMain.handle('data:save', (_event, payload) => {
  try {
    writeJsonAtomic(DATA_FILE(), payload);
    return { ok: true };
  } catch (err) {
    console.error('Veri kaydetme hatasi:', err);
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('window:toggleFullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('window:setFullscreen', (_event, flag) => {
  if (!mainWindow) return false;
  mainWindow.setFullScreen(Boolean(flag));
  return mainWindow.isFullScreen();
});

ipcMain.handle('window:setTitle', (_event, title) => {
  if (mainWindow && title) mainWindow.setTitle(String(title));
  return true;
});

ipcMain.handle('shell:openDataFolder', async () => {
  const dir = app.getPath('userData');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  await shell.openPath(dir);
  return { ok: true, dir };
});

ipcMain.handle('dialog:exportBackup', async (_event, { defaultName, data }) => {
  if (!mainWindow) return { canceled: true };
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Tam Kasa Yedeği Kaydet',
    defaultPath: defaultName || 'yazar-kasa-yedek.json',
    filters: [{ name: 'JSON Yedek', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  try {
    fs.writeFileSync(result.filePath, JSON.stringify(data, null, 2), 'utf-8');
    return { canceled: false, filePath: result.filePath };
  } catch (err) {
    console.error('Yedek kaydetme hatasi:', err);
    return { canceled: true, error: err.message };
  }
});

ipcMain.handle('dialog:importBackup', async () => {
  if (!mainWindow) return { canceled: true };
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Kasa Yedeğinden Geri Yükle',
    properties: ['openFile'],
    filters: [{ name: 'JSON Yedek', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePaths || !result.filePaths.length) {
    return { canceled: true };
  }
  try {
    const raw = fs.readFileSync(result.filePaths[0], 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { canceled: false, error: 'Geçersiz yedek dosyası.' };
    }
    return { canceled: false, data: parsed };
  } catch (err) {
    console.error('Yedek okuma hatasi:', err);
    return { canceled: false, error: 'Yedek dosyası okunamadı: ' + err.message };
  }
});

ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  dataPath: DATA_FILE()
}));

ipcMain.handle('dialog:pickImage', async () => {
  if (!mainWindow) return { canceled: true };
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Ürün Fotoğrafı Seç',
    properties: ['openFile'],
    filters: [
      { name: 'Görseller', extensions: ['jpg', 'jpeg', 'png', 'webp'] }
    ]
  });
  if (result.canceled || !result.filePaths || !result.filePaths.length) {
    return { canceled: true };
  }
  try {
    const srcPath = result.filePaths[0];
    const ext = path.extname(srcPath).toLowerCase() || '.jpg';
    const imgDir = path.join(app.getPath('userData'), 'menu-images');
    if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });
    const fileName = `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}${ext}`;
    const destPath = path.join(imgDir, fileName);
    fs.copyFileSync(srcPath, destPath);
    return { canceled: false, url: pathToFileURL(destPath).href };
  } catch (err) {
    console.error('Görsel kopyalama hatasi:', err);
    return { canceled: true, error: err.message };
  }
});

ipcMain.handle('dialog:saveCsv', async (_event, { defaultName, content }) => {
  if (!mainWindow) return { canceled: true };
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Gün Sonu Raporunu Kaydet',
    defaultPath: defaultName || 'gun-sonu-raporu.csv',
    filters: [{ name: 'CSV (Excel)', extensions: ['csv'] }]
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  try {
    // Write UTF-8 with BOM so Turkish characters open cleanly in Excel
    fs.writeFileSync(result.filePath, '\uFEFF' + content, 'utf-8');
    return { canceled: false, filePath: result.filePath };
  } catch (err) {
    console.error('CSV kaydetme hatasi:', err);
    return { canceled: true, error: err.message };
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
