import Dexie, { Table } from 'dexie'
import { Schedule, UserPreferences } from '../types'

export class TaskSchedulerDB extends Dexie {
  schedules!: Table<Schedule>
  preferences!: Table<UserPreferences>

  constructor() {
    super('TaskSchedulerDB')

    this.version(1).stores({
      schedules: 'id, date, status, createdAt, updatedAt',
      preferences: 'id'
    })

    // Initialize default preferences
    this.on('ready', async () => {
      const count = await this.preferences.count()
      if (count === 0) {
        await this.preferences.add({
          id: 'default',
          dayStart: '08:00',
          dayEnd: '22:00',
          breakDuration: 10,
          checkInterval: 30,
          reminderBeforeTask: 5,
          enableNotifications: true,
          enableSounds: true,
          theme: 'system',
          enableEmailNotifications: false,
          enableWhatsAppNotifications: false
        })
      }
    })
  }
}

export const db = new TaskSchedulerDB()

// Database operations
export const scheduleOperations = {
  async getAll(): Promise<Schedule[]> {
    return await db.schedules.toArray()
  },

  async getById(id: string): Promise<Schedule | undefined> {
    return await db.schedules.get(id)
  },

  async create(schedule: Schedule): Promise<string> {
    const id = await db.schedules.add(schedule)
    return id.toString()
  },

  async update(id: string, updates: Partial<Schedule>): Promise<void> {
    await db.schedules.update(id, {
      ...updates,
      updatedAt: new Date()
    })
  },

  async delete(id: string): Promise<void> {
    await db.schedules.delete(id)
  },

  async getByDateRange(startDate: string, endDate: string): Promise<Schedule[]> {
    return await db.schedules
      .where('date')
      .between(startDate, endDate)
      .toArray()
  },

  async getByStatus(status: Schedule['status']): Promise<Schedule[]> {
    return await db.schedules
      .where('status')
      .equals(status)
      .toArray()
  }
}

export const preferencesOperations = {
  async get(): Promise<UserPreferences> {
    const prefs = await db.preferences.get('default')
    if (!prefs) {
      throw new Error('Preferences not found')
    }
    return prefs
  },

  async update(updates: Partial<UserPreferences>): Promise<void> {
    await db.preferences.update('default', updates)
  }
}
