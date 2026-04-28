// Requirements: 3.4, 4.5, 5.2
import { app, BrowserWindow, shell, ipcMain } from 'electron'
import { join } from 'path'
import { getConfig, setConfig } from './store'
import { showNotification } from './notifier'
import { startScheduler, stopScheduler } from './reminderScheduler'
import type { AppConfig } from '../shared/types'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
    // Restore saved window bounds (Requirements: 4.5)
    const savedBounds = getConfig('windowBounds')
    const alwaysOnTop = getConfig('alwaysOnTop')

    mainWindow = new BrowserWindow({
        x: savedBounds.x,
        y: savedBounds.y,
        width: savedBounds.width,
        height: savedBounds.height,
        show: false,
        autoHideMenuBar: true,
        frame: false,
        transparent: true,
        alwaysOnTop,
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })

    mainWindow.on('ready-to-show', () => {
        mainWindow!.show()
    })

    // Persist window bounds on close (Requirements: 4.5)
    mainWindow.on('close', () => {
        if (mainWindow) {
            const bounds = mainWindow.getBounds()
            setConfig('windowBounds', bounds)
        }
    })

    mainWindow.webContents.setWindowOpenHandler((details) => {
        shell.openExternal(details.url)
        return { action: 'deny' }
    })

    if (process.env['ELECTRON_RENDERER_URL']) {
        mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }
}

function registerIpcHandlers(): void {
    // store:get / store:set (Requirements: 4.5, 5.2)
    ipcMain.handle('store:get', (_event, key: keyof AppConfig) => {
        return getConfig(key)
    })

    ipcMain.handle('store:set', (_event, key: keyof AppConfig, value: AppConfig[typeof key]) => {
        setConfig(key, value)
    })

    // notify:show (Requirements: 3.4)
    ipcMain.handle('notify:show', (_event, title: string, body: string) => {
        showNotification(title, body)
    })

    // window:setAlwaysOnTop (Requirements: 4.2)
    ipcMain.handle('window:setAlwaysOnTop', (_event, flag: boolean) => {
        console.log('[Main] window:setAlwaysOnTop called with flag:', flag, 'mainWindow exists:', !!mainWindow)
        if (mainWindow) {
            mainWindow.setAlwaysOnTop(flag)
            console.log('[Main] setAlwaysOnTop called, isAlwaysOnTop:', mainWindow.isAlwaysOnTop())
            setConfig('alwaysOnTop', flag)
        }
    })

    // window:minimize / window:close
    ipcMain.handle('window:minimize', () => {
        mainWindow?.minimize()
    })

    ipcMain.handle('window:close', () => {
        mainWindow?.close()
    })
}

app.whenReady().then(() => {
    app.on('browser-window-created', (_, window) => {
        // Register keyboard shortcuts for the window
        window.webContents.on('before-input-event', (_event, input) => {
            if (input.key === 'F12') window.webContents.openDevTools()
        })
    })

    registerIpcHandlers()
    createWindow()

    // Start reminder scheduler (Requirements: 3.4, 3.5)
    startScheduler({
        getReminders: () => getConfig('reminders'),
        setReminders: (reminders) => setConfig('reminders', reminders),
        notify: showNotification,
        getWindow: () => mainWindow
    })

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})

app.on('window-all-closed', () => {
    stopScheduler()
    if (process.platform !== 'darwin') {
        app.quit()
    }
})
