export interface Task {
  id: string
  type: 'heading' | 'task' | 'step' | 'fact' | 'motivation' | 'text'
  content: string
  time?: number // in minutes
  children?: Task[]
  parentId?: string
  createdAt: Date
  updatedAt: Date
}

export interface TimeBlock {
  id: string
  taskId: string
  startTime: string // HH:mm format
  endTime: string // HH:mm format
  duration: number // in minutes
  isCompleted: boolean
  notes?: string
}

export interface Schedule {
  id: string
  title: string
  date: string // YYYY-MM-DD format
  tasks: Task[]
  timeBlocks: TimeBlock[]
  status: 'draft' | 'active' | 'completed' | 'archived'
  createdAt: Date
  updatedAt: Date
  totalEstimatedTime: number // in minutes
}

export interface UserPreferences {
  id: 'default'
  dayStart: string // HH:mm format, default "08:00"
  dayEnd: string // HH:mm format, default "22:00"
  breakDuration: number // in minutes, default 10
  checkInterval: number // in minutes, default 30
  reminderBeforeTask: number // in minutes, default 5
  enableNotifications: boolean
  enableSounds: boolean
  theme: 'light' | 'dark' | 'system'
  // Notification channels
  enableEmailNotifications: boolean
  enableWhatsAppNotifications: boolean
  emailAddress?: string
  whatsAppNumber?: string
  // API configuration (for email service)
  emailService?: 'sendgrid' | 'mailgun' | 'smtp' | 'custom'
  emailApiKey?: string
  emailApiUrl?: string
  // WhatsApp API configuration (e.g., Twilio, WhatsApp Business API)
  whatsAppApiKey?: string
  whatsAppApiUrl?: string
  whatsAppAccountId?: string
}

export interface RuntimeState {
  isRunning: boolean
  currentBlockId?: string
  nextBlockId?: string
  startTime?: Date
  pausedAt?: Date
  totalPausedTime: number // in milliseconds
  completedBlocks: string[]
}

export interface BlockType {
  type: Task['type']
  label: string
  icon: string
  placeholder: string
}
