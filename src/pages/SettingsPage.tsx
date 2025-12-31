import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Save, Clock, Bell, Monitor } from 'lucide-react'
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
    theme: 'system'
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
