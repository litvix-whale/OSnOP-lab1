import { contextBridge, ipcRenderer } from "electron";

type FileEncoding = "utf8" | "win1251";

interface SaveRequest {
  filePath: string;
  text: string;
  encoding: FileEncoding;
}

interface SaveAsRequest {
  defaultPath?: string;
  text: string;
  encoding: FileEncoding;
}

const api = {
  openFile: (encoding: FileEncoding) =>
    ipcRenderer.invoke("dialog:open", encoding),
  readFile: (filePath: string, encoding: FileEncoding) =>
    ipcRenderer.invoke("file:read", filePath, encoding),
  saveFile: (payload: SaveRequest) => ipcRenderer.invoke("file:save", payload),
  saveAs: (payload: SaveAsRequest) =>
    ipcRenderer.invoke("dialog:saveAs", payload),
};

contextBridge.exposeInMainWorld("electronAPI", api);
