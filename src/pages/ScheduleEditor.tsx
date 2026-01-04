import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { Play, Pause, Square, Save, Calendar, Clock, ChevronLeft, ChevronRight, Home } from 'lucide-react'
import TaskCreator from '../components/TaskCreator'
import TaskCalendar from '../components/TaskCalendar'
import ErrorBoundary from '../components/ErrorBoundary'
import { Schedule, Task, TimeBlock } from '../types'
import { scheduleOperations, preferencesOperations } from '../utils/database'
import { runtimeScheduler } from '../utils/runtimeScheduler'

const EditorContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${props => props.theme.spacing.lg};
  padding-bottom: ${props => props.theme.spacing.md};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`

const Title = styled.h1`
  font-size: ${props => props.theme.fontSize.xl};
  font-weight: ${props => props.theme.fontWeight.bold};
  color: ${props => props.theme.colors.text};
  margin: 0;
`

const ScheduleInfo = styled.div`
  display: flex;
  align-items: center;
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.fontSize.sm};

  svg {
    margin-right: ${props => props.theme.spacing.xs};
  }
`

const ActionBar = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
  align-items: center;
  flex-wrap: wrap;
`

const NavigationBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${props => props.theme.spacing.md};
  margin-bottom: ${props => props.theme.spacing.lg};
  padding: ${props => props.theme.spacing.md};
  background: linear-gradient(135deg, ${props => props.theme.colors.backgroundSecondary} 0%, ${props => props.theme.colors.background} 100%);
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 2px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
`

const NavControls = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
`

const NavButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  background-color: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 40px;
  height: 40px;
  font-weight: ${props => props.theme.fontWeight.medium};

  &:hover:not(:disabled) {
    background-color: ${props => props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
    color: white;
    transform: translateY(-1px);
    box-shadow: ${props => props.theme.shadows.sm};
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    background-color: ${props => props.theme.colors.backgroundTertiary};
  }

  svg {
    width: 20px;
    height: 20px;
  }
`

const DateSelectorWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`

const DateSelector = styled.input`
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.lg};
  border: 2px solid ${props => props.theme.colors.primary};
  border-radius: ${props => props.theme.borderRadius.md};
  background-color: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  font-size: ${props => props.theme.fontSize.md};
  font-weight: ${props => props.theme.fontWeight.semibold};
  cursor: pointer;
  min-width: 160px;
  text-align: center;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primaryLight};
    background-color: white;
  }

  &::-webkit-calendar-picker-indicator {
    cursor: pointer;
    opacity: 0.6;
    margin-left: ${props => props.theme.spacing.xs};
    
    &:hover {
      opacity: 1;
    }
  }
`

const HomeButton = styled(NavButton)`
  background-color: ${props => props.theme.colors.backgroundSecondary};
  border-color: ${props => props.theme.colors.border};
  
  &:hover:not(:disabled) {
    background-color: ${props => props.theme.colors.primary};
    color: white;
    border-color: ${props => props.theme.colors.primary};
  }
`


const ActionButton = styled.button<{ variant?: 'primary' | 'secondary' | 'danger' }>`
  display: flex;
  align-items: center;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border-radius: ${props => props.theme.borderRadius.md};
  font-weight: ${props => props.theme.fontWeight.medium};
  cursor: pointer;
  transition: all 0.2s ease;
  gap: ${props => props.theme.spacing.xs};

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background-color: ${props.theme.colors.primary};
          color: white;
          &:hover {
            background-color: ${props.theme.colors.primaryHover};
          }
        `
      case 'danger':
        return `
          background-color: ${props.theme.colors.error};
          color: white;
          &:hover {
            background-color: #d63031;
          }
        `
      default:
        return `
          background-color: ${props.theme.colors.backgroundSecondary};
          color: ${props.theme.colors.text};
          border: 1px solid ${props.theme.colors.border};
          &:hover {
            background-color: ${props.theme.colors.backgroundTertiary};
          }
        `
    }
  }}
`


const ScheduleEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [loading, setLoading] = useState(!!id) // Start loading if we have an ID
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  console.log('ScheduleEditor rendered with id:', id, 'loading:', loading)

  useEffect(() => {
    console.log('ScheduleEditor useEffect triggered with id:', id)
    if (id) {
      console.log('Calling loadSchedule with id:', id)
      loadSchedule(id)
    } else {
      console.log('No id parameter found, redirecting to home')
      navigate('/')
    }
  }, [id])

  // Keyboard shortcuts for navigation
  useEffect(() => {
    if (!schedule) return

    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle if not typing in an input/textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      // Left arrow or Ctrl+Left for previous day
      if (e.key === 'ArrowLeft' || (e.ctrlKey && e.key === 'ArrowLeft')) {
        e.preventDefault()
        navigateToPreviousDay()
      }
      // Right arrow or Ctrl+Right for next day
      else if (e.key === 'ArrowRight' || (e.ctrlKey && e.key === 'ArrowRight')) {
        e.preventDefault()
        navigateToNextDay()
      }
      // Home key to go back to calendar
      else if (e.key === 'Home' && !e.ctrlKey) {
        e.preventDefault()
        navigate('/')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [schedule])

  useEffect(() => {
    // Request notification permission on mount
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    // Set up notification callback for runtime scheduler
    runtimeScheduler.setNotificationCallback((title, body) => {
      if (window.electronAPI) {
        window.electronAPI.showNotification({ title, body })
      } else if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body })
      }
    })

    // Check if schedule is currently running
    const checkRunningStatus = async () => {
      const schedulerRunning = runtimeScheduler.isRunning()
      const schedulerPaused = runtimeScheduler.getIsPaused()
      setIsRunning(schedulerRunning)
      setIsPaused(schedulerPaused)

      if (window.electronAPI) {
        const electronRunning = await window.electronAPI.getIsRunning()
        setIsRunning(schedulerRunning || electronRunning)
      }
    }
    checkRunningStatus()

    // Check status periodically
    const statusCheckInterval = setInterval(checkRunningStatus, 1000)

    // Listen for schedule state changes
    let unsubscribeStarted: (() => void) | undefined
    let unsubscribePaused: (() => void) | undefined
    let unsubscribeStopped: (() => void) | undefined

    if (window.electronAPI) {
      unsubscribeStarted = window.electronAPI.onScheduleStarted(() => setIsRunning(true))
      unsubscribePaused = window.electronAPI.onSchedulePaused(() => {
        runtimeScheduler.pause()
        setIsRunning(false)
      })
      unsubscribeStopped = window.electronAPI.onScheduleStopped(() => {
        runtimeScheduler.stop()
        setIsRunning(false)
      })
    }

    // Cleanup on unmount
    return () => {
      clearInterval(statusCheckInterval)
      unsubscribeStarted?.()
      unsubscribePaused?.()
      unsubscribeStopped?.()
      runtimeScheduler.stop()
    }
  }, [])

  const loadSchedule = async (scheduleId: string) => {
    console.log('Loading schedule with ID:', scheduleId)
    setLoading(true)
    try {
      // Stop any running scheduler before loading new schedule
      runtimeScheduler.stop()
      setIsRunning(false)
      setIsPaused(false)

      const scheduleData = await scheduleOperations.getById(scheduleId)
      console.log('Raw schedule data from DB:', scheduleData)

      if (scheduleData) {
        console.log('Schedule found, setting state')
        setSchedule(scheduleData)
        
        // If schedule is active, restart the runtime scheduler
        if (scheduleData.status === 'active') {
          try {
            const preferences = await preferencesOperations.get()
            runtimeScheduler.start(scheduleData, preferences)
            setIsRunning(true)
          } catch (error) {
            console.error('Failed to restart runtime scheduler:', error)
          }
        }
      } else {
        console.log('Schedule not found in database')
        alert(`Schedule not found. Redirecting to calendar.`)
        navigate('/')
      }
    } catch (error) {
      console.error('Failed to load schedule:', error)
      alert(`Error loading schedule: ${error instanceof Error ? error.message : String(error)}`)
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const saveSchedule = async (scheduleToSave?: Schedule) => {
    const scheduleToUpdate = scheduleToSave || schedule
    if (!scheduleToUpdate) return

    try {
      await scheduleOperations.update(scheduleToUpdate.id, scheduleToUpdate)
      // Show success feedback (could add toast notification here)
    } catch (error) {
      console.error('Failed to save schedule:', error)
    }
  }

  const formatDate = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const navigateToDate = async (targetDate: string) => {
    // Don't navigate if already on this date
    if (schedule && schedule.date === targetDate) {
      return
    }

    setLoading(true)
    try {
      // Stop current runtime scheduler before navigating
      runtimeScheduler.stop()
      setIsRunning(false)
      setIsPaused(false)

      // Use the same approach as WelcomePage - get all schedules and find by date
      const allSchedules = await scheduleOperations.getAll()
      const existingSchedule = allSchedules.find(
        schedule => schedule.date === targetDate
      )
      
      if (existingSchedule) {
        // Navigate to existing schedule - this will trigger useEffect which loads the schedule
        navigate(`/schedule/${existingSchedule.id}`)
      } else {
        // Create new schedule for this date
        const dateObj = new Date(targetDate)
        const newSchedule: Schedule = {
          id: crypto.randomUUID(),
          title: `Schedule for ${dateObj.toLocaleDateString()}`,
          date: targetDate,
          tasks: [],
          timeBlocks: [],
          status: 'draft',
          createdAt: new Date(),
          updatedAt: new Date(),
          totalEstimatedTime: 0,
        }
        
        await scheduleOperations.create(newSchedule)
        navigate(`/schedule/${newSchedule.id}`)
      }
    } catch (error) {
      console.error('Failed to navigate to date:', error)
      setLoading(false)
      alert('Failed to navigate to selected date. Please try again.')
    }
  }

  const navigateToPreviousDay = async () => {
    if (!schedule) return
    
    const currentDate = new Date(schedule.date)
    currentDate.setDate(currentDate.getDate() - 1)
    const previousDate = formatDate(currentDate)
    await navigateToDate(previousDate)
  }

  const navigateToNextDay = async () => {
    if (!schedule) return
    
    const currentDate = new Date(schedule.date)
    currentDate.setDate(currentDate.getDate() + 1)
    const nextDate = formatDate(currentDate)
    await navigateToDate(nextDate)
  }

  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value
    if (newDate === schedule?.date) return // Already on this date
    await navigateToDate(newDate)
  }

  const checkTimeOverlap = (newTimeBlock: TimeBlock, existingTimeBlocks: TimeBlock[]): boolean => {
    return existingTimeBlocks.some(existing => {
      // Don't check overlap with itself (for editing)
      if (existing.id === newTimeBlock.id) return false

      const newStart = newTimeBlock.startTime
      const newEnd = newTimeBlock.endTime
      const existingStart = existing.startTime
      const existingEnd = existing.endTime

      // Check if time ranges overlap
      return (newStart < existingEnd && newEnd > existingStart)
    })
  }

  const handleTaskAdd = async (task: Task, timeBlock: TimeBlock) => {
    if (!schedule) return

    // Check for time overlaps
    if (checkTimeOverlap(timeBlock, schedule.timeBlocks)) {
      alert('This time slot conflicts with an existing task. Please choose a different time.')
      return
    }

    const updatedSchedule = {
      ...schedule,
      tasks: [...schedule.tasks, task],
      timeBlocks: [...schedule.timeBlocks, timeBlock],
      updatedAt: new Date(),
      totalEstimatedTime: schedule.totalEstimatedTime + (task.time || 0)
    }
    setSchedule(updatedSchedule)
    
    // Update runtime scheduler if running
    if (runtimeScheduler.isRunning() || runtimeScheduler.getIsPaused()) {
      runtimeScheduler.updateSchedule(updatedSchedule)
    }
    
    // Auto-save after adding task
    await saveSchedule(updatedSchedule)
  }

  const handleTaskToggle = async (taskId: string) => {
    if (!schedule) return

    const updatedTimeBlocks = schedule.timeBlocks.map(block =>
      block.taskId === taskId
        ? { ...block, isCompleted: !block.isCompleted }
        : block
    )

    const updatedSchedule = {
      ...schedule,
      timeBlocks: updatedTimeBlocks,
      updatedAt: new Date()
    }
    setSchedule(updatedSchedule)
    
    // Update runtime scheduler if running
    if (runtimeScheduler.isRunning() || runtimeScheduler.getIsPaused()) {
      runtimeScheduler.updateSchedule(updatedSchedule)
    }
    
    // Auto-save after toggling task completion
    await saveSchedule(updatedSchedule)
  }

  const handleTaskEdit = async (updatedTask: Task, updatedTimeBlock: TimeBlock) => {
    if (!schedule) return

    // Check for time overlaps (excluding the current task being edited)
    const otherTimeBlocks = schedule.timeBlocks.filter(tb => tb.id !== updatedTimeBlock.id)
    if (checkTimeOverlap(updatedTimeBlock, otherTimeBlocks)) {
      alert('This time slot conflicts with an existing task. Please choose a different time.')
      return
    }

    const updatedTasks = schedule.tasks.map(task =>
      task.id === updatedTask.id ? updatedTask : task
    )
    const updatedTimeBlocks = schedule.timeBlocks.map(timeBlock =>
      timeBlock.id === updatedTimeBlock.id ? updatedTimeBlock : timeBlock
    )

    const updatedSchedule = {
      ...schedule,
      tasks: updatedTasks,
      timeBlocks: updatedTimeBlocks,
      updatedAt: new Date()
    }
    setSchedule(updatedSchedule)
    
    // Update runtime scheduler if running
    if (runtimeScheduler.isRunning() || runtimeScheduler.getIsPaused()) {
      runtimeScheduler.updateSchedule(updatedSchedule)
    }
    
    // Auto-save after editing task
    await saveSchedule(updatedSchedule)
  }

  const handleTaskDelete = async (taskId: string) => {
    if (!schedule) return

    const updatedTasks = schedule.tasks.filter(task => task.id !== taskId)
    const updatedTimeBlocks = schedule.timeBlocks.filter(block => block.taskId !== taskId)
    const deletedTask = schedule.tasks.find(task => task.id === taskId)

    const updatedSchedule = {
      ...schedule,
      tasks: updatedTasks,
      timeBlocks: updatedTimeBlocks,
      updatedAt: new Date(),
      totalEstimatedTime: schedule.totalEstimatedTime - (deletedTask?.time || 0)
    }
    setSchedule(updatedSchedule)
    
    // Update runtime scheduler if running
    if (runtimeScheduler.isRunning() || runtimeScheduler.getIsPaused()) {
      runtimeScheduler.updateSchedule(updatedSchedule)
    }
    
    // Auto-save after deleting task
    await saveSchedule(updatedSchedule)
  }


  const startSchedule = async () => {
    if (!schedule || schedule.status !== 'draft') return

    try {
      // Load preferences for reminder settings
      const preferences = await preferencesOperations.get()

      // Update schedule status
      const updatedSchedule = {
        ...schedule,
        status: 'active' as const,
        updatedAt: new Date()
      }
      await scheduleOperations.update(schedule.id, updatedSchedule)
      setSchedule(updatedSchedule)

      // Start the runtime scheduler
      runtimeScheduler.start(updatedSchedule, preferences)

      // Start the Electron schedule (for tray menu, etc.)
      if (window.electronAPI) {
        await window.electronAPI.startSchedule()
      }

      setIsRunning(true)
    } catch (error) {
      console.error('Failed to start schedule:', error)
      alert('Failed to start schedule. Please try again.')
    }
  }

  const pauseSchedule = async () => {
    // Pause the runtime scheduler
    runtimeScheduler.pause()
    
    // Pause Electron schedule
    if (window.electronAPI) {
      await window.electronAPI.pauseSchedule()
    }
    
    setIsPaused(true)
  }

  const resumeSchedule = async () => {
    if (!schedule || schedule.status !== 'active') return

    try {
      // Resume the runtime scheduler
      runtimeScheduler.resume()

      // Resume Electron schedule (if it supports resume)
      // Note: Electron API might need resume method, but pause/resume can be the same toggle
      if (window.electronAPI) {
        // We can call startSchedule to resume, or add a resume method
        await window.electronAPI.startSchedule()
      }

      setIsPaused(false)
      setIsRunning(true)
    } catch (error) {
      console.error('Failed to resume schedule:', error)
    }
  }

  const stopSchedule = async () => {
    if (!schedule) return

    try {
      // Stop the runtime scheduler
      runtimeScheduler.stop()

      // Update schedule status
      const updatedSchedule = {
        ...schedule,
        status: 'completed' as const,
        updatedAt: new Date()
      }
      await scheduleOperations.update(schedule.id, updatedSchedule)
      setSchedule(updatedSchedule)

      // Stop Electron schedule
      if (window.electronAPI) {
        await window.electronAPI.stopSchedule()
      }

      setIsRunning(false)
    } catch (error) {
      console.error('Failed to stop schedule:', error)
    }
  }

  if (loading) {
    console.log('ScheduleEditor is in loading state')
    return <div>Loading schedule...</div>
  }

  if (!schedule) {
    return <div>Schedule not found</div>
  }

  const canStartSchedule = schedule.status === 'draft' && schedule.timeBlocks.length > 0
  const canStopSchedule = schedule.status === 'active'

  return (
    <ErrorBoundary>
      <EditorContainer>
        <NavigationBar>
          <NavControls>
            <HomeButton
              onClick={() => navigate('/')}
              title="Back to Calendar (Home key)"
            >
              <Home size={18} />
            </HomeButton>
          </NavControls>

          <NavControls>
            <NavButton
              onClick={navigateToPreviousDay}
              title="Previous Day (←)"
              disabled={loading}
            >
              <ChevronLeft size={20} />
            </NavButton>
            
            <DateSelectorWrapper>
              <DateSelector
                type="date"
                value={schedule.date}
                onChange={handleDateChange}
                title="Select Date"
                disabled={loading}
              />
            </DateSelectorWrapper>
            
            <NavButton
              onClick={navigateToNextDay}
              title="Next Day (→)"
              disabled={loading}
            >
              <ChevronRight size={20} />
            </NavButton>
          </NavControls>
        </NavigationBar>

        <Header>
          <div>
            <Title>{schedule.title}</Title>
            <ScheduleInfo>
              <Calendar size={14} />
              {new Date(schedule.date).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
              <Clock size={14} style={{ marginLeft: '12px' }} />
              Total: {schedule.totalEstimatedTime} min
            </ScheduleInfo>
          </div>

          <ActionBar>
            <ActionButton onClick={() => saveSchedule()}>
              <Save size={16} />
              Save
            </ActionButton>

            {canStartSchedule && (
              <ActionButton variant="primary" onClick={startSchedule}>
                <Play size={16} />
                Start Schedule
              </ActionButton>
            )}

            {isRunning && !isPaused && (
              <ActionButton variant="secondary" onClick={pauseSchedule}>
                <Pause size={16} />
                Pause
              </ActionButton>
            )}
            {isPaused && (
              <ActionButton variant="primary" onClick={resumeSchedule}>
                <Play size={16} />
                Resume
              </ActionButton>
            )}

            {canStopSchedule && (
              <ActionButton variant="danger" onClick={stopSchedule}>
                <Square size={16} />
                Stop Schedule
              </ActionButton>
            )}
          </ActionBar>
        </Header>

        <TaskCreator scheduleDate={schedule.date} onTaskAdd={handleTaskAdd} />

        <TaskCalendar
          scheduleDate={schedule.date}
          tasks={schedule.tasks}
          timeBlocks={schedule.timeBlocks}
          onTaskToggle={handleTaskToggle}
          onTaskEdit={handleTaskEdit}
          onTaskDelete={handleTaskDelete}
        />
      </EditorContainer>
    </ErrorBoundary>
  )
}

export default ScheduleEditor
