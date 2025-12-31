import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Schedule control
  getIsRunning: () => ipcRenderer.invoke('get-is-running'),
  startSchedule: () => ipcRenderer.invoke('start-schedule'),
  pauseSchedule: () => ipcRenderer.invoke('pause-schedule'),
  stopSchedule: () => ipcRenderer.invoke('stop-schedule'),

  // Notifications
  showNotification: (options: { title: string; body: string; icon?: string }) =>
    ipcRenderer.invoke('show-notification', options),

  // IPC event listeners
  onScheduleStarted: (callback: () => void) => {
    ipcRenderer.on('schedule-started', callback)
    return () => ipcRenderer.removeListener('schedule-started', callback)
  },

  onSchedulePaused: (callback: () => void) => {
    ipcRenderer.on('schedule-paused', callback)
    return () => ipcRenderer.removeListener('schedule-paused', callback)
  },

  onScheduleStopped: (callback: () => void) => {
    ipcRenderer.on('schedule-stopped', callback)
    return () => ipcRenderer.removeListener('schedule-stopped', callback)
  },
})

// Type declarations for TypeScript
declare global {
  interface Window {
    electronAPI: {
      getIsRunning: () => Promise<boolean>
      startSchedule: () => Promise<void>
      pauseSchedule: () => Promise<void>
      stopSchedule: () => Promise<void>
      showNotification: (options: { title: string; body: string; icon?: string }) => Promise<boolean>
      onScheduleStarted: (callback: () => void) => () => void
      onSchedulePaused: (callback: () => void) => () => void
      onScheduleStopped: (callback: () => void) => () => void
    }
  }
}
