import { contextBridge, ipcRenderer } from 'electron'

// Custom APIs for renderer
const api = {
    store: {
        get: (key: string) => ipcRenderer.invoke('store:get', key),
        set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value)
    },
    notify: {
        show: (title: string, body: string) => ipcRenderer.invoke('notify:show', title, body)
    },
    window: {
        setAlwaysOnTop: (flag: boolean) => ipcRenderer.invoke('window:setAlwaysOnTop', flag),
        minimize: () => ipcRenderer.invoke('window:minimize'),
        close: () => ipcRenderer.invoke('window:close')
    },
    onReminderTriggered: (callback: (reminder: unknown) => void) => {
        ipcRenderer.on('reminder:triggered', (_event, reminder) => callback(reminder))
    }
}

if (process.contextIsolated) {
    try {
        contextBridge.exposeInMainWorld('api', api)
    } catch (error) {
        console.error(error)
    }
} else {
    // @ts-ignore (define in dts)
    window.api = api
}
