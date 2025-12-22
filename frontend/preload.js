const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  selectPDF: () => ipcRenderer.invoke("select-pdf"),
  saveFile: (data) => ipcRenderer.invoke("save-file", data),
  onTriggerUpload: (callback) => ipcRenderer.on("trigger-upload", callback),
});
