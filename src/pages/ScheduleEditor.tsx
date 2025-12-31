import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { Play, Pause, Square, Save, Calendar, Clock } from 'lucide-react'
import TaskCreator from '../components/TaskCreator'
import TaskCalendar from '../components/TaskCalendar'
import ErrorBoundary from '../components/ErrorBoundary'
import { Schedule, Task, TimeBlock } from '../types'
import { scheduleOperations } from '../utils/database'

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

  useEffect(() => {
    // Check if schedule is currently running
    const checkRunningStatus = async () => {
      if (window.electronAPI) {
        const running = await window.electronAPI.getIsRunning()
        setIsRunning(running)
      }
    }
    checkRunningStatus()

    // Listen for schedule state changes
    if (window.electronAPI) {
      const unsubscribeStarted = window.electronAPI.onScheduleStarted(() => setIsRunning(true))
      const unsubscribePaused = window.electronAPI.onSchedulePaused(() => setIsRunning(false))
      const unsubscribeStopped = window.electronAPI.onScheduleStopped(() => setIsRunning(false))

      return () => {
        unsubscribeStarted()
        unsubscribePaused()
        unsubscribeStopped()
      }
    }
  }, [])

  const loadSchedule = async (scheduleId: string) => {
    console.log('Loading schedule with ID:', scheduleId)
    try {
      console.log('Testing database connection...')
      const allSchedules = await scheduleOperations.getAll()
      console.log('All schedules in DB:', allSchedules)

      console.log('Calling database operation...')
      const scheduleData = await scheduleOperations.getById(scheduleId)
      console.log('Raw schedule data from DB:', scheduleData)

      if (scheduleData) {
        console.log('Schedule found, setting state')
        setSchedule(scheduleData)
      } else {
        console.log('Schedule not found in database')
        alert(`Schedule with ID ${scheduleId} not found. Available schedules: ${allSchedules.length}`)
        navigate('/')
      }
    } catch (error) {
      console.error('Failed to load schedule:', error)
      alert(`Error loading schedule: ${error instanceof Error ? error.message : String(error)}`)
      navigate('/')
    } finally {
      console.log('Setting loading to false')
      setLoading(false)
    }
  }

  const saveSchedule = async () => {
    if (!schedule) return

    try {
      await scheduleOperations.update(schedule.id, schedule)
      // Show success feedback (could add toast notification here)
    } catch (error) {
      console.error('Failed to save schedule:', error)
    }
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

  const handleTaskAdd = (task: Task, timeBlock: TimeBlock) => {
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
  }

  const handleTaskToggle = (taskId: string) => {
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
  }

  const handleTaskEdit = (updatedTask: Task, updatedTimeBlock: TimeBlock) => {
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
  }

  const handleTaskDelete = (taskId: string) => {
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
  }


  const startSchedule = async () => {
    if (!schedule || schedule.status !== 'draft') return

    try {
      // Update schedule status
      const updatedSchedule = {
        ...schedule,
        status: 'active' as const,
        updatedAt: new Date()
      }
      await scheduleOperations.update(schedule.id, updatedSchedule)
      setSchedule(updatedSchedule)

      // Start the runtime engine
      if (window.electronAPI) {
        await window.electronAPI.startSchedule()
      }
    } catch (error) {
      console.error('Failed to start schedule:', error)
    }
  }

  const pauseSchedule = async () => {
    if (window.electronAPI) {
      await window.electronAPI.pauseSchedule()
    }
  }

  const stopSchedule = async () => {
    if (!schedule) return

    try {
      // Update schedule status
      const updatedSchedule = {
        ...schedule,
        status: 'completed' as const,
        updatedAt: new Date()
      }
      await scheduleOperations.update(schedule.id, updatedSchedule)
      setSchedule(updatedSchedule)

      // Stop the runtime engine
      if (window.electronAPI) {
        await window.electronAPI.stopSchedule()
      }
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
        <Header>
          <div>
            <Title>{schedule.title}</Title>
            <ScheduleInfo>
              <Calendar size={14} />
              {new Date(schedule.date).toLocaleDateString()}
              <Clock size={14} style={{ marginLeft: '12px' }} />
              Total: {schedule.totalEstimatedTime} min
            </ScheduleInfo>
          </div>

          <ActionBar>
            <ActionButton onClick={saveSchedule}>
              <Save size={16} />
              Save
            </ActionButton>

            {canStartSchedule && (
              <ActionButton variant="primary" onClick={startSchedule}>
                <Play size={16} />
                Start Schedule
              </ActionButton>
            )}

            {isRunning && (
              <ActionButton variant="secondary" onClick={pauseSchedule}>
                <Pause size={16} />
                Pause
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
