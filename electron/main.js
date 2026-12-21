const { app, BrowserWindow, Menu, shell, dialog, session, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const APP_NAME = 'DeepSeekReader';
const ROOT = path.join(__dirname, '..');
const APP_URL = 'app://reader/index.html';
const SMOKE = process.env.DSR_SMOKE === '1';

app.setName(APP_NAME);

/* 使用自定义 app:// 协议承载页面，保证 localStorage / IndexedDB 拥有稳定的持久化来源 */
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;
let saveTimer = null;

function stateFile() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState() {
  try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch { return {}; }
}

function writeWindowState() {
  if (!win || win.isDestroyed()) return;
  try {
    const b = win.getNormalBounds();
    fs.mkdirSync(path.dirname(stateFile()), { recursive: true });
    fs.writeFileSync(stateFile(), JSON.stringify({ ...b, maximized: win.isMaximized() }));
  } catch { /* 忽略窗口状态写入失败 */ }
}

function scheduleSaveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeWindowState, 300);
}

function isVisibleOnSomeDisplay(bounds) {
  try {
    const { screen } = require('electron');
    return screen.getAllDisplays().some((d) => {
      const wa = d.workArea;
      return bounds.x < wa.x + wa.width - 80 && bounds.x + bounds.width > wa.x + 80
        && bounds.y < wa.y + wa.height - 80 && bounds.y + bounds.height > wa.y + 40;
    });
  } catch { return false; }
}

function registerAppProtocol() {
  protocol.handle('app', async (req) => {
    try {
      const u = new URL(req.url);
      let rel = decodeURIComponent(u.pathname);
      if (!rel || rel === '/') rel = '/index.html';
      const target = path.normalize(path.join(ROOT, rel));
      if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
        return new Response('Not found', { status: 404 });
      }
      return await net.fetch(pathToFileURL(target).toString());
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
}

function buildMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac ? [{
      label: APP_NAME,
      submenu: [
        { role: 'about', label: '关于 ' + APP_NAME },
        { type: 'separator' },
        { role: 'hide', label: '隐藏 ' + APP_NAME },
        { role: 'hideOthers', label: '隐藏其他' },
        { role: 'unhide', label: '全部显示' },
        { type: 'separator' },
        { role: 'quit', label: '退出 ' + APP_NAME },
      ],
    }] : []),
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '切换全屏' },
        ...(isMac ? [] : [{ type: 'separator' }, { role: 'reload', label: '重新载入' }]),
      ],
    },
    {
      label: '窗口',
      submenu: [
        { role: 'minimize', label: '最小化' },
        ...(isMac
          ? [{ role: 'zoom', label: '缩放' }, { type: 'separator' }, { role: 'front', label: '前置全部窗口' }]
          : [{ role: 'close', label: '关闭' }]),
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/* 导出文件时弹出系统「另存为」对话框；先把页面失焦保护时间窗刷新，避免弹窗触发摸鱼伪装 */
function setupDownloads() {
  session.defaultSession.on('will-download', (event, item, webContents) => {
    const owner = BrowserWindow.fromWebContents(webContents);
    const suggested = item.getFilename() || 'download.txt';
    item.pause();
    (async () => {
      try {
        await webContents.executeJavaScript('typeof guardBlur === "function" && guardBlur()');
      } catch { /* 页面未就绪时忽略 */ }
      let res;
      try {
        res = await dialog.showSaveDialog(owner, {
          title: '保存文件',
          defaultPath: path.join(app.getPath('downloads'), suggested),
        });
      } catch {
        res = { canceled: true };
      }
      if (res.canceled || !res.filePath) { item.cancel(); return; }
      item.setSavePath(res.filePath);
      item.resume();
    })();
  });
}

function createWindow() {
  const st = loadWindowState();
  const bounds = { width: 1320, height: 860 };
  if (Number.isFinite(st.width) && Number.isFinite(st.height)) {
    bounds.width = Math.max(st.width, 960);
    bounds.height = Math.max(st.height, 620);
  }
  const opts = {
    ...bounds,
    minWidth: 960,
    minHeight: 620,
    title: APP_NAME,
    backgroundColor: '#ffffff',
    show: false,
    autoHideMenuBar: process.platform !== 'darwin',
    icon: path.join(ROOT, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  };
  if (Number.isFinite(st.x) && Number.isFinite(st.y) && isVisibleOnSomeDisplay({ ...bounds, x: st.x, y: st.y })) {
    opts.x = st.x;
    opts.y = st.y;
  }

  win = new BrowserWindow(opts);
  if (st.maximized) win.maximize();

  win.once('ready-to-show', () => {
    if (!SMOKE) win.show();
  });
  win.on('resize', scheduleSaveState);
  win.on('move', scheduleSaveState);
  win.on('maximize', scheduleSaveState);
  win.on('unmaximize', scheduleSaveState);
  win.on('close', () => {
    clearTimeout(saveTimer);
    writeWindowState();
  });
  win.on('closed', () => { win = null; });

  /* 站外链接一律交给系统浏览器，避免把应用窗口导航走 */
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://')) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });

  if (SMOKE) {
    win.webContents.once('did-finish-load', async () => {
      try {
        await new Promise((r) => setTimeout(r, 1500));
        const res = await win.webContents.executeJavaScript(`(async () => {
          const out = {};
          out.title = document.title;
          out.hasState = typeof state !== 'undefined';
          out.hasHandleSend = typeof handleSend === 'function';
          out.hasImport = typeof parseBookBuffer === 'function';
          localStorage.setItem('__smoke', '1');
          out.ls = localStorage.getItem('__smoke') === '1';
          try { await openDB(); out.idb = true; } catch (e) { out.idb = String(e); }
          out.desktop = !!(window.desktop && window.desktop.isDesktop);
          out.origin = location.origin;
          return JSON.stringify(out);
        })()`);
        console.log('SMOKE:' + res);
        app.exit(0);
      } catch (e) {
        console.error('SMOKE_ERR:' + e);
        app.exit(1);
      }
    });
  }

  win.loadURL(APP_URL);
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
});

app.whenReady().then(() => {
  registerAppProtocol();
  buildMenu();
  setupDownloads();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});