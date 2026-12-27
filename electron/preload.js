const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('HajimiBridge', {
  syncReminders: function (list, ringtone) {
    ipcRenderer.send('hajimi-sync-reminders', list, ringtone);
  },
  setCustomRingtone: function (dataUrl) {
    ipcRenderer.send('hajimi-set-custom-ringtone', dataUrl);
  },
  syncPetState: function (state) {
    ipcRenderer.send('hajimi-sync-pet-state', state);
  },
  petAlert: function (text) {
    ipcRenderer.send('hajimi-pet-alert', text);
  },
  petPoke: function () {
    ipcRenderer.send('hajimi-pet-poke');
  }
});

ipcRenderer.on('hajimi-reminder-triggered', function (event, ids) {
  if (typeof window.HajimiReminderTriggered === 'function') {
    window.HajimiReminderTriggered(ids);
  }
});
