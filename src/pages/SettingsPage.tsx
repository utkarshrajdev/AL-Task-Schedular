import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Save, Clock, Bell, Monitor, Mail, MessageCircle } from 'lucide-react'
import { UserPreferences } from '../types'
import { preferencesOperations } from '../utils/database'

const SettingsContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`

const Header = styled.div`
  margin-bottom: ${props => props.theme.spacing.xl};
`

const Title = styled.h1`
  font-size: ${props => props.theme.fontSize.xl};
  font-weight: ${props => props.theme.fontWeight.bold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.fontSize.md};
`

const SettingsSection = styled.div`
  background-color: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  margin-bottom: ${props => props.theme.spacing.lg};
`

const SectionTitle = styled.h2`
  font-size: ${props => props.theme.fontSize.lg};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.md};
  display: flex;
  align-items: center;

  svg {
    margin-right: ${props => props.theme.spacing.sm};
    color: ${props => props.theme.colors.primary};
  }
`

const SettingGroup = styled.div`
  margin-bottom: ${props => props.theme.spacing.lg};

  &:last-child {
    margin-bottom: 0;
  }
`

const SettingLabel = styled.label`
  display: block;
  font-weight: ${props => props.theme.fontWeight.medium};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`

const SettingDescription = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.fontSize.sm};
  margin-bottom: ${props => props.theme.spacing.md};
`

const InputGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
`

const TimeInput = styled.input`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.fontSize.md};
  width: 120px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 2px ${props => props.theme.colors.primaryLight};
  }
`

const NumberInput = styled.input`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.fontSize.md};
  width: 80px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 2px ${props => props.theme.colors.primaryLight};
  }
`

const TextInput = styled.input`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.fontSize.md};
  width: 100%;
  max-width: 400px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 2px ${props => props.theme.colors.primaryLight};
  }
`

const PasswordInput = styled(TextInput).attrs({ type: 'password' })``

const Select = styled.select`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.fontSize.md};
  background-color: ${props => props.theme.colors.background};
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 2px ${props => props.theme.colors.primaryLight};
  }
`

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  cursor: pointer;
`

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  cursor: pointer;
  font-weight: normal;
`

const SaveButton = styled.button`
  background-color: ${props => props.theme.colors.primary};
  color: white;
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  border-radius: ${props => props.theme.borderRadius.md};
  font-weight: ${props => props.theme.fontWeight.medium};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  transition: all 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.primaryHover};
  }

  &:disabled {
    background-color: ${props => props.theme.colors.textTertiary};
    cursor: not-allowed;
  }
`

const SettingsPage: React.FC = () => {
  const [preferences, setPreferences] = useState<UserPreferences>({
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
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      const prefs = await preferencesOperations.get()
      setPreferences(prefs)
    } catch (error) {
      console.error('Failed to load preferences:', error)
    } finally {
      setLoading(false)
    }
  }

  const savePreferences = async () => {
    setSaving(true)
    try {
      await preferencesOperations.update(preferences)
      // Could show success message here
    } catch (error) {
      console.error('Failed to save preferences:', error)
    } finally {
      setSaving(false)
    }
  }

  const updatePreference = <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    setPreferences(prev => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return <div>Loading settings...</div>
  }

  return (
    <SettingsContainer>
      <Header>
        <Title>Settings</Title>
        <Subtitle>Customize your task scheduling experience</Subtitle>
      </Header>

      <SettingsSection>
        <SectionTitle>
          <Clock size={20} />
          Day & Time Preferences
        </SectionTitle>

        <SettingGroup>
          <SettingLabel>Day Start & End Times</SettingLabel>
          <SettingDescription>
            Set your typical working hours for schedule planning
          </SettingDescription>
          <InputGroup>
            <TimeInput
              type="time"
              value={preferences.dayStart}
              onChange={(e) => updatePreference('dayStart', e.target.value)}
            />
            <span>to</span>
            <TimeInput
              type="time"
              value={preferences.dayEnd}
              onChange={(e) => updatePreference('dayEnd', e.target.value)}
            />
          </InputGroup>
        </SettingGroup>

        <SettingGroup>
          <SettingLabel>Break Duration (minutes)</SettingLabel>
          <SettingDescription>
            Default break time between tasks
          </SettingDescription>
          <NumberInput
            type="number"
            min="5"
            max="60"
            value={preferences.breakDuration}
            onChange={(e) => updatePreference('breakDuration', parseInt(e.target.value) || 10)}
          />
        </SettingGroup>

        <SettingGroup>
          <SettingLabel>Progress Check Interval (minutes)</SettingLabel>
          <SettingDescription>
            How often to check if you're on track during task execution
          </SettingDescription>
          <NumberInput
            type="number"
            min="15"
            max="120"
            value={preferences.checkInterval}
            onChange={(e) => updatePreference('checkInterval', parseInt(e.target.value) || 30)}
          />
        </SettingGroup>

        <SettingGroup>
          <SettingLabel>Reminder Before Task (minutes)</SettingLabel>
          <SettingDescription>
            How early to remind you before a task starts
          </SettingDescription>
          <NumberInput
            type="number"
            min="1"
            max="30"
            value={preferences.reminderBeforeTask}
            onChange={(e) => updatePreference('reminderBeforeTask', parseInt(e.target.value) || 5)}
          />
        </SettingGroup>
      </SettingsSection>

      <SettingsSection>
        <SectionTitle>
          <Bell size={20} />
          Notifications & Sounds
        </SectionTitle>

        <SettingGroup>
          <CheckboxLabel>
            <Checkbox
              type="checkbox"
              checked={preferences.enableNotifications}
              onChange={(e) => updatePreference('enableNotifications', e.target.checked)}
            />
            Enable desktop notifications
          </CheckboxLabel>
          <SettingDescription>
            Show system notifications for reminders and progress checks
          </SettingDescription>
        </SettingGroup>

        <SettingGroup>
          <CheckboxLabel>
            <Checkbox
              type="checkbox"
              checked={preferences.enableSounds}
              onChange={(e) => updatePreference('enableSounds', e.target.checked)}
            />
            Enable notification sounds
          </CheckboxLabel>
          <SettingDescription>
            Play sounds with notifications (requires notifications to be enabled)
          </SettingDescription>
        </SettingGroup>
      </SettingsSection>

      <SettingsSection>
        <SectionTitle>
          <Mail size={20} />
          Email Notifications
        </SectionTitle>

        <SettingGroup>
          <CheckboxLabel>
            <Checkbox
              type="checkbox"
              checked={preferences.enableEmailNotifications}
              onChange={(e) => updatePreference('enableEmailNotifications', e.target.checked)}
            />
            Enable email notifications
          </CheckboxLabel>
          <SettingDescription>
            Receive task reminders via email
          </SettingDescription>
        </SettingGroup>

        {preferences.enableEmailNotifications && (
          <>
            <SettingGroup>
              <SettingLabel>Email Address</SettingLabel>
              <SettingDescription>
                Your email address for receiving notifications
              </SettingDescription>
              <TextInput
                type="email"
                placeholder="your.email@example.com"
                value={preferences.emailAddress || ''}
                onChange={(e) => updatePreference('emailAddress', e.target.value)}
              />
            </SettingGroup>

            <SettingGroup>
              <SettingLabel>Email Service</SettingLabel>
              <SettingDescription>
                Choose your email service provider (requires API configuration)
              </SettingDescription>
              <Select
                value={preferences.emailService || 'sendgrid'}
                onChange={(e) => updatePreference('emailService', e.target.value as UserPreferences['emailService'])}
              >
                <option value="sendgrid">SendGrid</option>
                <option value="mailgun">Mailgun</option>
                <option value="smtp">SMTP</option>
                <option value="custom">Custom API</option>
              </Select>
            </SettingGroup>

            <SettingGroup>
              <SettingLabel>Email API Key / Token</SettingLabel>
              <SettingDescription>
                Your email service API key (kept secure, stored locally)
              </SettingDescription>
              <PasswordInput
                placeholder="Enter API key"
                value={preferences.emailApiKey || ''}
                onChange={(e) => updatePreference('emailApiKey', e.target.value)}
              />
            </SettingGroup>

            <SettingGroup>
              <SettingLabel>Email API URL (Optional)</SettingLabel>
              <SettingDescription>
                Custom API endpoint URL (leave empty for default service URLs)
              </SettingDescription>
              <TextInput
                type="url"
                placeholder="https://api.sendgrid.com/v3/mail/send"
                value={preferences.emailApiUrl || ''}
                onChange={(e) => updatePreference('emailApiUrl', e.target.value)}
              />
            </SettingGroup>
          </>
        )}
      </SettingsSection>

      <SettingsSection>
        <SectionTitle>
          <MessageCircle size={20} />
          WhatsApp Notifications
        </SectionTitle>

        <SettingGroup>
          <CheckboxLabel>
            <Checkbox
              type="checkbox"
              checked={preferences.enableWhatsAppNotifications}
              onChange={(e) => updatePreference('enableWhatsAppNotifications', e.target.checked)}
            />
            Enable WhatsApp notifications
          </CheckboxLabel>
          <SettingDescription>
            Receive task reminders via WhatsApp (requires WhatsApp Business API)
          </SettingDescription>
        </SettingGroup>

        {preferences.enableWhatsAppNotifications && (
          <>
            <SettingGroup>
              <SettingLabel>WhatsApp Number</SettingLabel>
              <SettingDescription>
                Your WhatsApp number with country code (e.g., +1234567890)
              </SettingDescription>
              <TextInput
                type="tel"
                placeholder="+1234567890"
                value={preferences.whatsAppNumber || ''}
                onChange={(e) => updatePreference('whatsAppNumber', e.target.value)}
              />
            </SettingGroup>

            <SettingGroup>
              <SettingLabel>WhatsApp API Key / Token</SettingLabel>
              <SettingDescription>
                Your WhatsApp service API key (e.g., Twilio Account SID and Auth Token)
              </SettingDescription>
              <PasswordInput
                placeholder="Enter API key"
                value={preferences.whatsAppApiKey || ''}
                onChange={(e) => updatePreference('whatsAppApiKey', e.target.value)}
              />
            </SettingGroup>

            <SettingGroup>
              <SettingLabel>WhatsApp API URL</SettingLabel>
              <SettingDescription>
                WhatsApp API endpoint URL (e.g., Twilio API endpoint)
              </SettingDescription>
              <TextInput
                type="url"
                placeholder="https://api.twilio.com/2010-04-01/Accounts/{AccountSid}/Messages.json"
                value={preferences.whatsAppApiUrl || ''}
                onChange={(e) => updatePreference('whatsAppApiUrl', e.target.value)}
              />
            </SettingGroup>

            <SettingGroup>
              <SettingLabel>Account ID (Optional)</SettingLabel>
              <SettingDescription>
                Additional account identifier if required by your service
              </SettingDescription>
              <TextInput
                placeholder="Account ID"
                value={preferences.whatsAppAccountId || ''}
                onChange={(e) => updatePreference('whatsAppAccountId', e.target.value)}
              />
            </SettingGroup>
          </>
        )}
      </SettingsSection>

      <SettingsSection>
        <SectionTitle>
          <Monitor size={20} />
          Appearance
        </SectionTitle>

        <SettingGroup>
          <SettingLabel>Theme</SettingLabel>
          <SettingDescription>
            Choose your preferred color scheme
          </SettingDescription>
          <Select
            value={preferences.theme}
            onChange={(e) => updatePreference('theme', e.target.value as UserPreferences['theme'])}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </Select>
        </SettingGroup>
      </SettingsSection>

      <SaveButton onClick={savePreferences} disabled={saving}>
        <Save size={16} />
        {saving ? 'Saving...' : 'Save Settings'}
      </SaveButton>
    </SettingsContainer>
  )
}

export default SettingsPage
