const openBtn = document.getElementById("open-btn") as HTMLButtonElement;
const saveBtn = document.getElementById("save-btn") as HTMLButtonElement;
const saveAsBtn = document.getElementById("save-as-btn") as HTMLButtonElement;
const reloadBtn = document.getElementById("reload-btn") as HTMLButtonElement;
const encodingSelect = document.getElementById(
  "encoding-select",
) as HTMLSelectElement;
const editor = document.getElementById("editor") as HTMLTextAreaElement;
const filePathLabel = document.getElementById("file-path") as HTMLSpanElement;
const statusLabel = document.getElementById("status") as HTMLSpanElement;

let currentFilePath: string | null = null;
let isDirty = false;

function getEncoding(): FileEncoding {
  return encodingSelect.value === "win1251" ? "win1251" : "utf8";
}

function setStatus(text: string): void {
  statusLabel.textContent = text;
}

function setCurrentFile(filePath: string | null): void {
  currentFilePath = filePath;
  filePathLabel.textContent = filePath ?? "Файл не вибрано";
}

function confirmLoseChanges(): boolean {
  if (!isDirty) {
    return true;
  }
  return window.confirm("Є незбережені зміни. Продовжити без збереження?");
}

editor.addEventListener("input", () => {
  isDirty = true;
  setStatus("Зміни не збережені");
});

openBtn.addEventListener("click", async () => {
  if (!confirmLoseChanges()) {
    return;
  }

  try {
    const selectedEncoding = getEncoding();
    const result = await window.electronAPI.openFile(selectedEncoding);

    if (result.canceled) {
      setStatus("Відкриття скасовано");
      return;
    }

    editor.value = result.text ?? "";
    setCurrentFile(result.filePath ?? null);
    isDirty = false;
    setStatus(`Файл відкрито (${selectedEncoding.toUpperCase()})`);
  } catch (error) {
    setStatus(`Помилка відкриття: ${(error as Error).message}`);
  }
});

reloadBtn.addEventListener("click", async () => {
  if (!currentFilePath) {
    setStatus("Немає відкритого файлу для перечитування");
    return;
  }

  if (!confirmLoseChanges()) {
    return;
  }

  try {
    const selectedEncoding = getEncoding();
    const result = await window.electronAPI.readFile(
      currentFilePath,
      selectedEncoding,
    );
    editor.value = result.text;
    isDirty = false;
    setStatus(`Файл перечитано (${selectedEncoding.toUpperCase()})`);
  } catch (error) {
    setStatus(`Помилка перечитування: ${(error as Error).message}`);
  }
});

saveBtn.addEventListener("click", async () => {
  try {
    const selectedEncoding = getEncoding();
    const text = editor.value;

    if (!currentFilePath) {
      const saveAsResult = await window.electronAPI.saveAs({
        text,
        encoding: selectedEncoding,
      });

      if (saveAsResult.canceled) {
        setStatus("Збереження скасовано");
        return;
      }

      setCurrentFile(saveAsResult.filePath ?? null);
      isDirty = false;
      setStatus(`Файл збережено (${selectedEncoding.toUpperCase()})`);
      return;
    }

    await window.electronAPI.saveFile({
      filePath: currentFilePath,
      text,
      encoding: selectedEncoding,
    });

    isDirty = false;
    setStatus(`Файл збережено (${selectedEncoding.toUpperCase()})`);
  } catch (error) {
    setStatus(`Помилка збереження: ${(error as Error).message}`);
  }
});

saveAsBtn.addEventListener("click", async () => {
  try {
    const selectedEncoding = getEncoding();
    const saveAsResult = await window.electronAPI.saveAs({
      defaultPath: currentFilePath ?? undefined,
      text: editor.value,
      encoding: selectedEncoding,
    });

    if (saveAsResult.canceled) {
      setStatus("Збереження скасовано");
      return;
    }

    setCurrentFile(saveAsResult.filePath ?? null);
    isDirty = false;
    setStatus(`Файл збережено як... (${selectedEncoding.toUpperCase()})`);
  } catch (error) {
    setStatus(`Помилка збереження: ${(error as Error).message}`);
  }
});

setStatus("Готово до роботи");
setCurrentFile(null);
