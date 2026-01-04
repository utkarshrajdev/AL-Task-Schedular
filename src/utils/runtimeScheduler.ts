import dayjs from 'dayjs'
import { Schedule, TimeBlock, Task, UserPreferences } from '../types'
import { notificationService, NotificationMessage } from './notificationService'

export interface RuntimeSchedulerState {
  isRunning: boolean
  isPaused: boolean
  currentSchedule: Schedule | null
  preferences: UserPreferences | null
  notifiedBlocks: Set<string> // Track which blocks have been reminded
  currentBlockId: string | null
  checkIntervalId: number | null
  pauseStartTime: Date | null
  totalPausedTime: number // in milliseconds
}

class RuntimeScheduler {
  private state: RuntimeSchedulerState = {
    isRunning: false,
    isPaused: false,
    currentSchedule: null,
    preferences: null,
    notifiedBlocks: new Set(),
    currentBlockId: null,
    checkIntervalId: null,
    pauseStartTime: null,
    totalPausedTime: 0
  }

  private onNotificationCallback?: (title: string, body: string) => void

  constructor() {
    // Initialize
  }

  setNotificationCallback(callback: (title: string, body: string) => void) {
    this.onNotificationCallback = callback
  }

  async start(schedule: Schedule, preferences: UserPreferences) {
    if (this.state.isRunning) {
      console.warn('Runtime scheduler is already running')
      return
    }

    this.state.currentSchedule = schedule
    this.state.preferences = preferences
    this.state.isRunning = true
    this.state.isPaused = false
    this.state.notifiedBlocks = new Set()
    this.state.totalPausedTime = 0

    console.log('Starting runtime scheduler for schedule:', schedule.id)
    this.checkTasks()
    
    // Check every minute for upcoming tasks
    this.state.checkIntervalId = window.setInterval(() => {
      if (!this.state.isPaused) {
        this.checkTasks()
      }
    }, 60000) // Check every minute
  }

  pause() {
    if (!this.state.isRunning || this.state.isPaused) {
      return
    }

    this.state.isPaused = true
    this.state.pauseStartTime = new Date()
    console.log('Runtime scheduler paused')
  }

  resume() {
    if (!this.state.isRunning || !this.state.isPaused) {
      return
    }

    if (this.state.pauseStartTime) {
      const pausedDuration = new Date().getTime() - this.state.pauseStartTime.getTime()
      this.state.totalPausedTime += pausedDuration
      this.state.pauseStartTime = null
    }

    this.state.isPaused = false
    console.log('Runtime scheduler resumed')
    // Immediately check tasks after resuming
    this.checkTasks()
  }

  stop() {
    if (this.state.checkIntervalId !== null) {
      window.clearInterval(this.state.checkIntervalId)
      this.state.checkIntervalId = null
    }

    this.state.isRunning = false
    this.state.isPaused = false
    this.state.currentSchedule = null
    this.state.preferences = null
    this.state.notifiedBlocks = new Set()
    this.state.currentBlockId = null
    this.state.totalPausedTime = 0
    this.state.pauseStartTime = null

    console.log('Runtime scheduler stopped')
  }

  updateSchedule(schedule: Schedule) {
    if (this.state.isRunning) {
      this.state.currentSchedule = schedule
      console.log('Runtime scheduler schedule updated')
    }
  }

  private checkTasks() {
    if (!this.state.currentSchedule || !this.state.preferences || this.state.isPaused) {
      return
    }

    const schedule = this.state.currentSchedule
    const preferences = this.state.preferences
    const now = dayjs()

    // Filter only incomplete time blocks
    const incompleteBlocks = schedule.timeBlocks.filter(block => !block.isCompleted)

    for (const timeBlock of incompleteBlocks) {
      const task = schedule.tasks.find(t => t.id === timeBlock.taskId)
      if (!task) continue

      // Calculate actual start time for today
      const taskStartTime = dayjs(`${schedule.date} ${timeBlock.startTime}`)
      const taskEndTime = dayjs(`${schedule.date} ${timeBlock.endTime}`)
      
      // Adjust for paused time if needed
      const adjustedNow = now.subtract(this.state.totalPausedTime, 'millisecond')

      // Check if we should send a reminder (before task starts)
      if (preferences.enableNotifications && preferences.reminderBeforeTask > 0) {
        const reminderTime = taskStartTime.subtract(preferences.reminderBeforeTask, 'minute')
        const reminderKey = `reminder-${timeBlock.id}`
        
        if (
          adjustedNow.isAfter(reminderTime) &&
          adjustedNow.isBefore(taskStartTime) &&
          !this.state.notifiedBlocks.has(reminderKey)
        ) {
          this.sendNotification(
            `Task Reminder: ${task.content}`,
            `Starting in ${preferences.reminderBeforeTask} minute${preferences.reminderBeforeTask !== 1 ? 's' : ''} at ${timeBlock.startTime}`,
            task.content,
            timeBlock.startTime
          ).catch(error => console.error('Failed to send reminder notification:', error))
          this.state.notifiedBlocks.add(reminderKey)
        }
      }

      // Check if task is starting now
      const startKey = `start-${timeBlock.id}`
      if (
        adjustedNow.isAfter(taskStartTime.subtract(1, 'minute')) &&
        adjustedNow.isBefore(taskEndTime) &&
        !this.state.notifiedBlocks.has(startKey)
      ) {
        this.sendNotification(
          `Task Starting: ${task.content}`,
          `Time to start! This task is scheduled until ${timeBlock.endTime}`,
          task.content,
          `${timeBlock.startTime} - ${timeBlock.endTime}`
        ).catch(error => console.error('Failed to send task start notification:', error))
        this.state.notifiedBlocks.add(startKey)
        this.state.currentBlockId = timeBlock.id
      }

      // Check if task just ended (if it wasn't completed)
      const endKey = `end-${timeBlock.id}`
      if (
        adjustedNow.isAfter(taskEndTime) &&
        adjustedNow.isBefore(taskEndTime.add(1, 'minute')) &&
        !this.state.notifiedBlocks.has(endKey) &&
        !timeBlock.isCompleted
      ) {
        this.sendNotification(
          `Task Time Ended: ${task.content}`,
          `The scheduled time for this task has ended.`,
          task.content,
          `${timeBlock.startTime} - ${timeBlock.endTime}`
        ).catch(error => console.error('Failed to send task end notification:', error))
        this.state.notifiedBlocks.add(endKey)
        
        // Clear current block if it was the active one
        if (this.state.currentBlockId === timeBlock.id) {
          this.state.currentBlockId = null
        }
      }
    }

    // Check for progress reminders (checkInterval)
    if (preferences.enableNotifications && preferences.checkInterval > 0) {
      const lastCheckKey = `progress-check-${schedule.id}`
      // This is a simplified check - in a real implementation, you might want more sophisticated tracking
      // For now, we'll just check at the interval
    }
  }

  private async sendNotification(title: string, body: string, taskName?: string, taskTime?: string) {
    if (!this.state.preferences) return

    const preferences = this.state.preferences
    const schedule = this.state.currentSchedule

    // Prepare notification message
    const message: NotificationMessage = {
      title,
      body,
      taskName,
      taskTime,
      scheduleDate: schedule?.date
    }

    // Determine which channels to use
    const channels = {
      desktop: preferences.enableNotifications,
      email: preferences.enableEmailNotifications && !!preferences.emailAddress,
      whatsapp: preferences.enableWhatsAppNotifications && !!preferences.whatsAppNumber
    }

    // Send via notification service (handles multiple channels)
    try {
      const results = await notificationService.sendNotification(
        message,
        channels,
        {
          emailAddress: preferences.emailAddress,
          apiKey: preferences.emailApiKey,
          apiUrl: preferences.emailApiUrl
        },
        {
          phoneNumber: preferences.whatsAppNumber,
          apiKey: preferences.whatsAppApiKey,
          apiUrl: preferences.whatsAppApiUrl,
          accountId: preferences.whatsAppAccountId
        },
        window.electronAPI
      )

      // Log results for debugging
      if (Object.values(results).some(r => r === false)) {
        console.warn('Some notification channels failed:', results)
      }
    } catch (error) {
      console.error('Failed to send notifications:', error)
      
      // Fallback to legacy callback if notification service fails
      if (this.onNotificationCallback) {
        this.onNotificationCallback(title, body)
      }
    }
  }

  getState(): Readonly<RuntimeSchedulerState> {
    return { ...this.state }
  }

  isRunning(): boolean {
    return this.state.isRunning && !this.state.isPaused
  }

  getIsPaused(): boolean {
    return this.state.isPaused
  }
}

// Singleton instance
export const runtimeScheduler = new RuntimeScheduler()

