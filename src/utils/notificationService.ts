/**
 * Notification Service
 * Handles sending notifications via multiple channels: Desktop, Email, WhatsApp
 */

export interface NotificationMessage {
  title: string
  body: string
  taskName?: string
  taskTime?: string
  scheduleDate?: string
}

export interface NotificationChannels {
  desktop?: boolean
  email?: boolean
  whatsapp?: boolean
}

class NotificationService {
  /**
   * Send notification via email
   */
  async sendEmail(
    emailAddress: string,
    message: NotificationMessage,
    apiKey?: string,
    apiUrl?: string
  ): Promise<boolean> {
    try {
      if (!emailAddress) {
        console.error('Email address is required')
        return false
      }

      // For now, we'll use a simple approach with email service APIs
      // In production, you'd use services like SendGrid, Mailgun, or your own backend
      
      // Example: Using a generic email API endpoint
      // This would typically be handled by your backend service
      if (apiUrl && apiKey) {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            to: emailAddress,
            subject: message.title,
            text: message.body,
            html: this.formatEmailHtml(message),
          }),
        })

        if (!response.ok) {
          throw new Error(`Email API error: ${response.statusText}`)
        }

        return true
      }

      // Fallback: Try using mailto link (limited functionality)
      console.warn('Email API not configured. Please configure email service in settings.')
      return false
    } catch (error) {
      console.error('Failed to send email notification:', error)
      return false
    }
  }

  /**
   * Send notification via WhatsApp
   */
  async sendWhatsApp(
    phoneNumber: string,
    message: NotificationMessage,
    apiKey?: string,
    apiUrl?: string,
    accountId?: string
  ): Promise<boolean> {
    try {
      if (!phoneNumber) {
        console.error('WhatsApp number is required')
        return false
      }

      // Format phone number (remove non-numeric characters, ensure country code)
      const formattedNumber = this.formatPhoneNumber(phoneNumber)

      // Example: Using WhatsApp Business API or Twilio
      if (apiUrl && apiKey) {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            to: formattedNumber,
            message: `${message.title}\n\n${message.body}`,
            accountId: accountId,
          }),
        })

        if (!response.ok) {
          throw new Error(`WhatsApp API error: ${response.statusText}`)
        }

        return true
      }

      // Fallback: Try using WhatsApp Web URL (opens WhatsApp with message)
      // This only works in browser, not ideal for automated notifications
      const whatsappMessage = encodeURIComponent(`${message.title}\n\n${message.body}`)
      const whatsappUrl = `https://wa.me/${formattedNumber}?text=${whatsappMessage}`
      
      console.warn('WhatsApp API not configured. Would open WhatsApp Web:', whatsappUrl)
      return false
    } catch (error) {
      console.error('Failed to send WhatsApp notification:', error)
      return false
    }
  }

  /**
   * Send desktop notification (browser/Electron)
   */
  async sendDesktopNotification(
    message: NotificationMessage,
    electronAPI?: any
  ): Promise<boolean> {
    try {
      if (electronAPI) {
        await electronAPI.showNotification({
          title: message.title,
          body: message.body,
        })
        return true
      }

      // Browser notification
      if ('Notification' in window) {
        if (Notification.permission === 'granted') {
          new Notification(message.title, { body: message.body })
          return true
        } else if (Notification.permission !== 'denied') {
          const permission = await Notification.requestPermission()
          if (permission === 'granted') {
            new Notification(message.title, { body: message.body })
            return true
          }
        }
      }

      return false
    } catch (error) {
      console.error('Failed to send desktop notification:', error)
      return false
    }
  }

  /**
   * Send notification via all enabled channels
   */
  async sendNotification(
    message: NotificationMessage,
    channels: NotificationChannels,
    emailConfig?: {
      emailAddress?: string
      apiKey?: string
      apiUrl?: string
    },
    whatsappConfig?: {
      phoneNumber?: string
      apiKey?: string
      apiUrl?: string
      accountId?: string
    },
    electronAPI?: any
  ): Promise<{ desktop?: boolean; email?: boolean; whatsapp?: boolean }> {
    const results: { desktop?: boolean; email?: boolean; whatsapp?: boolean } = {}

    // Send desktop notification
    if (channels.desktop) {
      results.desktop = await this.sendDesktopNotification(message, electronAPI)
    }

    // Send email notification
    if (channels.email && emailConfig?.emailAddress) {
      results.email = await this.sendEmail(
        emailConfig.emailAddress,
        message,
        emailConfig.apiKey,
        emailConfig.apiUrl
      )
    }

    // Send WhatsApp notification
    if (channels.whatsapp && whatsappConfig?.phoneNumber) {
      results.whatsapp = await this.sendWhatsApp(
        whatsappConfig.phoneNumber,
        message,
        whatsappConfig.apiKey,
        whatsappConfig.apiUrl,
        whatsappConfig.accountId
      )
    }

    return results
  }

  /**
   * Format phone number for WhatsApp (remove non-numeric, ensure country code)
   */
  private formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '')
    
    // If number doesn't start with country code, assume +1 (US) or add your default
    // For international, ensure it starts with country code
    return cleaned
  }

  /**
   * Format email HTML template
   */
  private formatEmailHtml(message: NotificationMessage): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4a90e2; color: white; padding: 20px; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .task-name { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
            .task-time { color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>${message.title}</h2>
            </div>
            <div class="content">
              ${message.taskName ? `<div class="task-name">${message.taskName}</div>` : ''}
              ${message.taskTime ? `<div class="task-time">Time: ${message.taskTime}</div>` : ''}
              <p>${message.body}</p>
            </div>
          </div>
        </body>
      </html>
    `
  }
}

export const notificationService = new NotificationService()

