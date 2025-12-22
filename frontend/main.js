const {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  Tray,
  Menu,
  nativeImage,
} = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

let mainWindow;
let tray = null;
let backendProcess = null;

// Backend management functions
function startBackend() {
  return new Promise((resolve, reject) => {
    try {
      const isDev = process.argv.includes("--dev");
      let backendPath;
      let pythonCmd;

      if (isDev) {
        // Development mode - use local backend
        backendPath = path.join(__dirname, "..", "backend", "app.py");
        pythonCmd = "python3";
      } else {
        // Production mode - use bundled backend
        const resourcesPath = process.resourcesPath;
        backendPath = path.join(resourcesPath, "backend", "app.py");
        pythonCmd = "python3";
      }

      console.log("Starting backend from:", backendPath);

      // Start the backend process
      backendProcess = spawn(pythonCmd, [backendPath], {
        cwd: path.dirname(backendPath),
        env: { ...process.env, PYTHONUNBUFFERED: "1" },
      });

      backendProcess.stdout.on("data", (data) => {
        console.log(`Backend: ${data}`);
      });

      backendProcess.stderr.on("data", (data) => {
        console.error(`Backend Error: ${data}`);
      });

      backendProcess.on("close", (code) => {
        console.log(`Backend process exited with code ${code}`);
        backendProcess = null;
      });

      backendProcess.on("error", (error) => {
        console.error("Failed to start backend:", error);
        reject(error);
      });

      // Wait a bit for the backend to start
      setTimeout(() => {
        resolve();
      }, 2000);
    } catch (error) {
      reject(error);
    }
  });
}

function stopBackend() {
  if (backendProcess) {
    console.log("Stopping backend process...");
    backendProcess.kill();
    backendProcess = null;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
    backgroundColor: "#fafaf8",
    titleBarStyle: "hiddenInset",
    frame: true,
    show: false,
  });

  mainWindow.loadFile("index.html");

  // Show window when ready
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  // Open DevTools in development
  if (process.argv.includes("--dev")) {
    mainWindow.webContents.openDevTools();
  }

  // Handle window close - hide instead of quit on macOS
  mainWindow.on("close", (event) => {
    if (process.platform === "darwin" && !app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  // Create a template icon for macOS menu bar
  // Template icons are monochrome and automatically adapt to light/dark mode
  // This creates a simple document icon
  const iconSize = 16;
  const canvas = {
    width: iconSize,
    height: iconSize,
  };

  // Create a simple document icon as SVG and convert to data URL
  const svgIcon = `
    <svg width="${iconSize}" height="${iconSize}" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 2h7l3 3v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"
            fill="black" stroke="black" stroke-width="0.5"/>
      <path d="M10 2v3h3" fill="none" stroke="black" stroke-width="0.5"/>
      <line x1="5" y1="8" x2="11" y2="8" stroke="white" stroke-width="0.8"/>
      <line x1="5" y1="10" x2="11" y2="10" stroke="white" stroke-width="0.8"/>
      <line x1="5" y1="12" x2="9" y2="12" stroke="white" stroke-width="0.8"/>
    </svg>
  `;

  const icon = nativeImage.createFromDataURL(
    "data:image/svg+xml;base64," + Buffer.from(svgIcon).toString("base64"),
  );

  // Mark as template for macOS to handle light/dark mode
  icon.setTemplateImage(true);

  tray = new Tray(icon);
  tray.setToolTip("Docling Studio");

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Show Docling Studio",
      click: () => {
        if (mainWindow) {
          mainWindow.show();
        } else {
          createWindow();
        }
      },
    },
    {
      label: "Upload PDF",
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.webContents.send("trigger-upload");
        } else {
          createWindow();
        }
      },
    },
    { type: "separator" },
    {
      label: "Quit",
      click: () => {
        app.isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  // On macOS, clicking the tray icon should show/hide the window
  tray.on("click", () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
      }
    } else {
      createWindow();
    }
  });
}

app.whenReady().then(async () => {
  try {
    // Start the backend first
    await startBackend();
    console.log("Backend started successfully");
  } catch (error) {
    console.error("Failed to start backend:", error);
    // Continue anyway - user might have backend running separately
  }

  createWindow();
  createTray();
});

app.on("window-all-closed", (event) => {
  // Don't quit on macOS when windows are closed, keep running in menu bar
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  app.isQuitting = true;
  stopBackend();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on("will-quit", () => {
  stopBackend();
});

// IPC Handlers
ipcMain.handle("select-pdf", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openFile"],
    filters: [{ name: "PDF Files", extensions: ["pdf"] }],
  });

  if (result.canceled) {
    return null;
  }

  const filePath = result.filePaths[0];
  const fileName = path.basename(filePath);
  const fileBuffer = fs.readFileSync(filePath);

  return {
    path: filePath,
    name: fileName,
    buffer: fileBuffer.toString("base64"),
  };
});

ipcMain.handle(
  "save-file",
  async (event, { content, defaultName, fileType }) => {
    const extension = fileType === "json" ? "json" : "md";
    const filters =
      fileType === "json"
        ? [{ name: "JSON Files", extensions: ["json"] }]
        : [{ name: "Markdown Files", extensions: ["md"] }];

    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: defaultName.replace(".pdf", `.${extension}`),
      filters: filters,
    });

    if (result.canceled) {
      return { success: false };
    }

    try {
      const contentToSave =
        fileType === "json" ? JSON.stringify(content, null, 2) : content;

      fs.writeFileSync(result.filePath, contentToSave, "utf8");
      return { success: true, path: result.filePath };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
);
