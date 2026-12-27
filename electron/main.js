const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, powerMonitor, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

// 允许隐藏的音频窗口在闹钟触发时直接播放铃声
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.setAppUserModelId('com.hajimi.memo');

const packagedIndex = path.join(__dirname, 'index.html');
const APP_DIR = fs.existsSync(packagedIndex) ? __dirname : path.join(__dirname, '..', 'app');
const INDEX_FILE = path.join(APP_DIR, 'index.html');
const ICON_PNG = path.join(APP_DIR, 'icons', 'icon-192.png');
const ICON_ICO = path.join(APP_DIR, 'icons', 'icon.ico');

let mainWindow = null;
let audioWindow = null;
let petWindow = null;
let tray = null;
let isQuitting = false;
let petVisible = false;
let lastPetState = { mood: 'idle', pet: 'bunny', done: 0, total: 0, percent: 0 };

// 待触发的原生提醒：{ id, text, emoji, at, vibrate, ringtone, tone }
let activeReminders = [];
let customRingtoneData = null;
const scheduledTimers = new Map();

if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
}

function showWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  } else {
    createWindow();
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 720,
    minWidth: 420,
    minHeight: 560,
    title: '哈吉米备忘录',
    icon: ICON_ICO,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      spellcheck: false
    }
  });

  mainWindow.loadFile(INDEX_FILE);
  mainWindow.setMenu(null);

  // 关闭窗口只隐藏到托盘，进程继续运行以便按时提醒
  mainWindow.on('close', function (event) {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

function getAudioWindow() {
  if (audioWindow && !audioWindow.isDestroyed()) return audioWindow;
  audioWindow = new BrowserWindow({
    show: false,
    width: 1,
    height: 1,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  audioWindow.loadFile(path.join(__dirname, 'audio-player.html'));
  return audioWindow;
}

function createPetWindow() {
  if (petWindow && !petWindow.isDestroyed()) return petWindow;
  const area = app.getPrimaryDisplay().workArea;
  petWindow = new BrowserWindow({
    width: 170,
    height: 190,
    x: area.x + area.width - 190,
    y: area.y + area.height - 220,
    transparent: true,
    frame: false,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'pet-preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  petWindow.loadFile(path.join(__dirname, 'pet.html'));
  petWindow.setIgnoreMouseEvents(false);
  petWindow.on('closed', function () {
    petWindow = null;
    petVisible = false;
  });
  petWindow.webContents.on('did-finish-load', function () {
    sendToPet('hajimi-pet-update', lastPetState);
  });
  return petWindow;
}

function sendToPet(channel, payload) {
  if (petWindow && !petWindow.isDestroyed()) {
    try { petWindow.webContents.send(channel, payload); } catch (e) {}
  }
}

function setPetVisible(visible) {
  petVisible = !!visible;
  if (petVisible) {
    const win = createPetWindow();
    win.showInactive();
  } else if (petWindow && !petWindow.isDestroyed()) {
    petWindow.hide();
  }
  if (tray) refreshTrayMenu();
}

function playSound(reminder) {
  if (!reminder.ringtone) return;
  try {
    const useCustom = reminder.tone === 'custom' && !!customRingtoneData;
    const win = getAudioWindow();
    const code = 'window.playAlarm && window.playAlarm(' +
      JSON.stringify(useCustom ? 'custom' : 'builtin') + ', ' +
      JSON.stringify(useCustom ? customRingtoneData : '') + ')';
    if (win.webContents.isLoading()) {
      win.webContents.once('did-finish-load', function () {
        try { win.webContents.executeJavaScript(code); } catch (e) {}
      });
    } else {
      win.webContents.executeJavaScript(code);
    }
  } catch (e) {}
}

function notifyRenderer(ids) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    try {
      mainWindow.webContents.send('hajimi-reminder-triggered', ids);
    } catch (e) {}
  }
}

function fireReminder(reminder) {
  // 从待触发列表移除，避免重复触发
  activeReminders = activeReminders.filter(function (r) { return r.id !== reminder.id; });
  const timer = scheduledTimers.get(reminder.id);
  if (timer) {
    clearTimeout(timer);
    scheduledTimers.delete(reminder.id);
  }

  const title = (reminder.emoji || '🌸') + ' 哈吉米备忘录提醒';
  try {
    const notification = new Notification({
      title: title,
      body: reminder.text || '该做这件事啦',
      icon: ICON_PNG,
      silent: !reminder.ringtone
    });
    notification.on('click', function () {
      showWindow();
    });
    notification.show();
  } catch (e) {}

  playSound(reminder);
  notifyRenderer([reminder.id]);
  sendToPet('hajimi-pet-alert', reminder.text || '该做这件事啦');
}

function scheduleReminder(reminder) {
  const delay = Math.max(0, reminder.at - Date.now());
  const timer = setTimeout(function () {
    scheduledTimers.delete(reminder.id);
    fireReminder(reminder);
  }, delay);
  scheduledTimers.set(reminder.id, timer);
}

function reschedule() {
  scheduledTimers.forEach(function (timer) { clearTimeout(timer); });
  scheduledTimers.clear();
  activeReminders.forEach(scheduleReminder);
}

function checkDue() {
  const now = Date.now();
  const due = activeReminders.filter(function (r) { return r.at <= now; });
  due.forEach(fireReminder);
}

ipcMain.on('hajimi-sync-reminders', function (event, list, ringtone) {
  activeReminders = Array.isArray(list) ? list.slice() : [];
  customRingtoneData = typeof ringtone === 'string'
    ? ringtone
    : (ringtone && ringtone.data) || null;
  reschedule();
});

ipcMain.on('hajimi-set-custom-ringtone', function (event, dataUrl) {
  customRingtoneData = typeof dataUrl === 'string' ? dataUrl : null;
});

ipcMain.on('hajimi-sync-pet-state', function (event, state) {
  lastPetState = state || { mood: 'idle', done: 0, total: 0, percent: 0 };
  sendToPet('hajimi-pet-update', lastPetState);
});

ipcMain.on('hajimi-pet-drag', function (event, dx, dy) {
  if (!petWindow || petWindow.isDestroyed()) return;
  const bounds = petWindow.getBounds();
  petWindow.setBounds({
    x: Math.round(bounds.x + dx),
    y: Math.round(bounds.y + dy),
    width: bounds.width,
    height: bounds.height
  });
});

ipcMain.on('hajimi-pet-poke', function () {
  sendToPet('hajimi-pet-poke');
});

ipcMain.on('hajimi-pet-click', function () {
  // 轻点桌宠不强制弹主界面，由桌宠自身播放互动动画
});

ipcMain.on('hajimi-pet-open', function () {
  showWindow();
});

function refreshTrayMenu() {
  if (!tray) return;
  const openAtLogin = app.getLoginItemSettings().openAtLogin;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '显示主界面', click: showWindow },
    {
      label: '显示桌宠',
      type: 'checkbox',
      checked: petVisible,
      click: function () { setPetVisible(!petVisible); }
    },
    {
      label: '开机自启',
      type: 'checkbox',
      checked: openAtLogin,
      click: function () {
        app.setLoginItemSettings({ openAtLogin: !openAtLogin });
        refreshTrayMenu();
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: function () {
        isQuitting = true;
        app.quit();
      }
    }
  ]));
}

function createTray() {
  let icon;
  try {
    icon = nativeImage.createFromPath(ICON_ICO);
    if (icon.isEmpty()) icon = nativeImage.createFromPath(ICON_PNG);
  } catch (e) {
    icon = nativeImage.createFromPath(ICON_PNG);
  }

  tray = new Tray(icon);
  tray.setToolTip('哈吉米备忘录');
  refreshTrayMenu();
  tray.on('double-click', showWindow);
}

app.whenReady().then(function () {
  createTray();
  createWindow();

  app.on('activate', function () {
    showWindow();
  });

  powerMonitor.on('resume', checkDue);
  setInterval(checkDue, 20000);
});

app.on('second-instance', function () {
  showWindow();
});

app.on('window-all-closed', function () {
  // 托盘常驻，不退出
});

app.on('before-quit', function () {
  isQuitting = true;
});
