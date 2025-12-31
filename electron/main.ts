// Only import Electron in Electron environment
let app: any, BrowserWindow: any, Menu: any, Tray: any, nativeImage: any, ipcMain: any, Notification: any
try {
  const electron = require('electron')
  app = electron.app
  BrowserWindow = electron.BrowserWindow
  Menu = electron.Menu
  Tray = electron.Tray
  nativeImage = electron.nativeImage
  ipcMain = electron.ipcMain
  Notification = electron.Notification
} catch (error) {
  // Electron not available (during build), use mock objects
  console.log('Electron not available, running in build mode')
}
import * as path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isRunning = false

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
try {
  if (require('electron-squirrel-startup')) {
    app.quit()
  }
} catch (error) {
  // electron-squirrel-startup not available, continue normally
}

const createWindow = (): void => {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    height: 800,
    width: 1200,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../../public/icon.png'),
    titleBarStyle: 'default',
    show: false, // Don't show until ready
  })

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // Emitted when the window is closed.
  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

const createTray = (): void => {
  const icon = nativeImage.createFromPath(path.join(__dirname, '../../public/tray-icon.png'))
  tray = new Tray(icon.resize({ width: 16, height: 16 }))

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show App',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
      }
    },
    {
      label: isRunning ? 'Pause Schedule' : 'Start Schedule',
      click: () => {
        if (isRunning) {
          pauseSchedule()
        } else {
          startSchedule()
        }
      }
    },
    {
      label: 'Stop Schedule',
      click: stopSchedule,
      enabled: isRunning
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setToolTip('AI Task Scheduler')
  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    mainWindow?.show()
    mainWindow?.focus()
  })
}

const startSchedule = () => {
  isRunning = true
  updateTrayMenu()
  mainWindow?.webContents.send('schedule-started')
  // Schedule logic will be handled by the renderer process
}

const pauseSchedule = () => {
  isRunning = false
  updateTrayMenu()
  mainWindow?.webContents.send('schedule-paused')
}

const stopSchedule = () => {
  isRunning = false
  updateTrayMenu()
  mainWindow?.webContents.send('schedule-stopped')
}

const updateTrayMenu = () => {
  if (tray) {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show App',
        click: () => {
          mainWindow?.show()
          mainWindow?.focus()
        }
      },
      {
        label: isRunning ? 'Pause Schedule' : 'Start Schedule',
        click: () => {
          if (isRunning) {
            pauseSchedule()
          } else {
            startSchedule()
          }
        }
      },
      {
        label: 'Stop Schedule',
        click: stopSchedule,
        enabled: isRunning
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.quit()
        }
      }
    ])
    tray.setContextMenu(contextMenu)
  }
}

// IPC handlers - only if Electron is available
if (ipcMain) {
  ipcMain.handle('get-is-running', () => isRunning)

  ipcMain.handle('start-schedule', () => {
    startSchedule()
  })

  ipcMain.handle('pause-schedule', () => {
    pauseSchedule()
  })

  ipcMain.handle('stop-schedule', () => {
    stopSchedule()
  })

  ipcMain.handle('show-notification', async (event, { title, body, icon }) => {
    const notification = new Notification({
      title,
      body,
      icon: icon ? path.join(__dirname, '../../public', icon) : undefined,
    })

    notification.show()
    return true
  })
}

// Only run Electron-specific code if Electron is available
if (app) {
  // This method will be called when Electron has finished initialization
  app.whenReady().then(() => {
    createWindow()
    createTray()

    app.on('activate', () => {
      // On macOS it's common to re-create a window in the app when the
      // dock icon is clicked and there are no other windows open.
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow()
      }
    })
  })

  // Quit when all windows are closed, except on macOS.
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit()
    }
  })

  // Prevent app from quitting when all windows are closed on macOS
  app.on('before-quit', () => {
    isRunning = false
  })
} else {
  console.log('Running in build mode - Electron not available')
}
