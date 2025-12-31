// Electron API types
export interface ElectronAPI {
  // Schedule control
  getIsRunning: () => Promise<boolean>
  startSchedule: () => Promise<void>
  pauseSchedule: () => Promise<void>
  stopSchedule: () => Promise<void>

  // Notifications
  showNotification: (options: { title: string; body: string; icon?: string }) => Promise<boolean>

  // IPC event listeners
  onScheduleStarted: (callback: () => void) => () => void
  onSchedulePaused: (callback: () => void) => () => void
  onScheduleStopped: (callback: () => void) => () => void
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}
