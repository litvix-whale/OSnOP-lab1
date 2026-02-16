type FileEncoding = "utf8" | "win1251";

interface ElectronAPI {
  openFile: (
    encoding: FileEncoding,
  ) => Promise<{ canceled: boolean; filePath?: string; text?: string }>;
  readFile: (
    filePath: string,
    encoding: FileEncoding,
  ) => Promise<{ filePath: string; text: string }>;
  saveFile: (payload: {
    filePath: string;
    text: string;
    encoding: FileEncoding;
  }) => Promise<{ filePath: string }>;
  saveAs: (payload: {
    defaultPath?: string;
    text: string;
    encoding: FileEncoding;
  }) => Promise<{ canceled: boolean; filePath?: string }>;
}

declare interface Window {
  electronAPI: ElectronAPI;
}
