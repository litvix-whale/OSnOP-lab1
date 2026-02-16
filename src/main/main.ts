import { app, BrowserWindow, dialog, ipcMain, Menu } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import iconv from "iconv-lite";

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

const windows1251 = "windows-1251";

function normalizeEncoding(
  encoding: FileEncoding,
): BufferEncoding | typeof windows1251 {
  return encoding === "win1251" ? windows1251 : "utf8";
}

async function readTextFile(
  filePath: string,
  encoding: FileEncoding,
): Promise<string> {
  const raw = await fs.readFile(filePath);
  if (encoding === "win1251") {
    return iconv.decode(raw, windows1251);
  }
  return raw.toString("utf8");
}

async function writeTextFile(
  filePath: string,
  text: string,
  encoding: FileEncoding,
): Promise<void> {
  if (encoding === "win1251") {
    const encoded = iconv.encode(text, windows1251);
    await fs.writeFile(filePath, encoded);
    return;
  }

  await fs.writeFile(filePath, text, { encoding: "utf8" });
}

function createMenu(): void {
  const menu = Menu.buildFromTemplate([
    {
      label: "Файл",
      submenu: [{ role: "quit", label: "Вихід" }],
    },
    {
      label: "Редагування",
      submenu: [
        { role: "undo", label: "Скасувати" },
        { role: "redo", label: "Повторити" },
        { type: "separator" },
        { role: "cut", label: "Вирізати" },
        { role: "copy", label: "Копіювати" },
        { role: "paste", label: "Вставити" },
        { role: "selectAll", label: "Виділити все" },
      ],
    },
  ]);

  Menu.setApplicationMenu(menu);
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  win.loadFile(path.join(__dirname, "../renderer/index.html"));
}

app.whenReady().then(() => {
  createMenu();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.handle("dialog:open", async (_event, encoding: FileEncoding) => {
  const result = await dialog.showOpenDialog({
    properties: ["openFile"],
    filters: [
      { name: "Text Files", extensions: ["txt", "md", "log", "csv"] },
      { name: "All Files", extensions: ["*"] },
    ],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  const filePath = result.filePaths[0];
  const text = await readTextFile(filePath, encoding);
  return { canceled: false, filePath, text, encoding };
});

ipcMain.handle(
  "file:read",
  async (_event, filePath: string, encoding: FileEncoding) => {
    const text = await readTextFile(filePath, encoding);
    return { filePath, text, encoding };
  },
);

ipcMain.handle("file:save", async (_event, payload: SaveRequest) => {
  await writeTextFile(payload.filePath, payload.text, payload.encoding);
  return {
    filePath: payload.filePath,
    encoding: normalizeEncoding(payload.encoding),
  };
});

ipcMain.handle("dialog:saveAs", async (_event, payload: SaveAsRequest) => {
  const result = await dialog.showSaveDialog({
    defaultPath: payload.defaultPath,
    filters: [
      { name: "Text Files", extensions: ["txt"] },
      { name: "All Files", extensions: ["*"] },
    ],
  });

  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }

  await writeTextFile(result.filePath, payload.text, payload.encoding);
  return {
    canceled: false,
    filePath: result.filePath,
    encoding: normalizeEncoding(payload.encoding),
  };
});
