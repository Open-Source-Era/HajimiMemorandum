const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('HajimiPetBridge', {
  onState: function (cb) {
    ipcRenderer.on('hajimi-pet-update', function (event, state) { cb(state); });
  },
  onAlert: function (cb) {
    ipcRenderer.on('hajimi-pet-alert', function (event, text) { cb(text); });
  },
  onPokeFromApp: function (cb) {
    ipcRenderer.on('hajimi-pet-poke', function () { cb(); });
  },
  dragBy: function (dx, dy) {
    ipcRenderer.send('hajimi-pet-drag', dx, dy);
  },
  notifyClick: function () {
    ipcRenderer.send('hajimi-pet-click');
  },
  openMainWindow: function () {
    ipcRenderer.send('hajimi-pet-open');
  }
});
