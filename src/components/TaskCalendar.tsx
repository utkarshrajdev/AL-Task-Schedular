import React from 'react'
import styled from 'styled-components'
import { Clock, Edit2, Trash2, CheckCircle, Circle } from 'lucide-react'
import { Task, TimeBlock } from '../types'
import dayjs from 'dayjs'

const CalendarContainer = styled.div`
  background-color: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
  max-width: 100%;
`

const CalendarHeader = styled.div`
  background-color: ${props => props.theme.colors.backgroundSecondary};
  padding: ${props => props.theme.spacing.lg};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`

const HeaderTitle = styled.h2`
  font-size: ${props => props.theme.fontSize.lg};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;

  svg {
    margin-right: ${props => props.theme.spacing.sm};
    color: ${props => props.theme.colors.primary};
  }
`

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: 80px 1fr;
  min-height: 720px;

  @media (max-width: 768px) {
    grid-template-columns: 60px 1fr;
  }
`

const TimeColumn = styled.div`
  background-color: ${props => props.theme.colors.backgroundSecondary};
  border-right: 1px solid ${props => props.theme.colors.borderLight};
  position: relative;
`

const TimeSlot = styled.div<{ height?: number }>`
  height: ${props => props.height || 60}px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: ${props => props.theme.spacing.sm};
  border-bottom: 1px solid ${props => props.theme.colors.borderLight};
  font-size: ${props => props.theme.fontSize.sm};
  color: ${props => props.theme.colors.textTertiary};
  font-weight: ${props => props.theme.fontWeight.medium};
  position: relative;

  @media (max-width: 768px) {
    font-size: ${props => props.theme.fontSize.xs};
    padding: ${props => props.theme.spacing.xs};
  }
`

const ScheduleColumn = styled.div`
  position: relative;
  min-height: 720px; /* 12 hours * 60px */

  @media (max-width: 768px) {
    min-height: 600px;
  }
`

const HourSlot = styled.div<{ height?: number }>`
  height: ${props => props.height || 60}px;
  border-bottom: 1px solid ${props => props.theme.colors.borderLight};
  position: relative;

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary}30;
  }
`

const TaskBlock = styled.div<{
  top: number
  height: number
  color: string
  isCompleted?: boolean
  hasOverlap?: boolean
}>`
  position: absolute;
  left: 8px;
  right: 8px;
  top: ${props => props.top}px;
  height: ${props => props.height}px;
  background: linear-gradient(135deg, ${props => props.color}20, ${props => props.color}15);
  border: 2px solid ${props => props.color};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.sm};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1;

  ${props => props.isCompleted && `
    opacity: 0.7;
    background: linear-gradient(135deg, ${props.theme.colors.success}20, ${props.theme.colors.success}15);
    border-color: ${props.theme.colors.success};
  `}

  ${props => props.hasOverlap && `
    border-color: ${props.theme.colors.error};
    background: linear-gradient(135deg, ${props.theme.colors.error}20, ${props.theme.colors.error}10);
    box-shadow: 0 0 0 2px ${props.theme.colors.error}40;
  `}

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    z-index: 10;
  }

  @media (max-width: 768px) {
    left: 4px;
    right: 4px;
    padding: ${props => props.theme.spacing.xs};
  }
`

const TaskBlockContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.xs};
`

const TaskBlockTitle = styled.div`
  font-size: ${props => props.theme.fontSize.sm};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  @media (max-width: 768px) {
    font-size: ${props => props.theme.fontSize.xs};
  }
`

const TaskBlockTime = styled.div`
  font-size: ${props => props.theme.fontSize.xs};
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.xs};

  svg {
    width: 12px;
    height: 12px;
  }
`

const TaskBlockActions = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.xs};
  opacity: 0;
  transition: opacity 0.2s ease;

  ${TaskBlock}:hover & {
    opacity: 1;
  }
`

const BlockActionButton = styled.button<{ variant?: 'edit' | 'delete' | 'complete' | 'save' | 'cancel' }>`
  background: none;
  border: none;
  cursor: pointer;
  padding: ${props => props.theme.spacing.xs};
  border-radius: ${props => props.theme.borderRadius.sm};
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  ${props => {
    switch (props.variant) {
      case 'complete':
        return `
          color: ${props.theme.colors.success};
          &:hover {
            background-color: ${props.theme.colors.success}20;
          }
        `
      case 'save':
        return `
          color: ${props.theme.colors.success};
          &:hover {
            background-color: ${props.theme.colors.success}20;
          }
        `
      case 'cancel':
        return `
          color: ${props.theme.colors.error};
          &:hover {
            background-color: ${props.theme.colors.error}20;
          }
        `
      case 'edit':
        return `
          color: ${props.theme.colors.primary};
          &:hover {
            background-color: ${props.theme.colors.primaryLight};
          }
        `
      case 'delete':
        return `
          color: ${props.theme.colors.error};
          &:hover {
            background-color: ${props.theme.colors.error}20;
          }
        `
      default:
        return `
          color: ${props.theme.colors.textTertiary};
          &:hover {
            background-color: ${props.theme.colors.backgroundSecondary};
          }
        `
    }
  }}

  svg {
    width: 14px;
    height: 14px;
  }
`

const EditInput = styled.input`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.sm};
  padding: ${props => props.theme.spacing.xs};
  font-size: ${props => props.theme.fontSize.sm};
  width: 100%;
  margin-bottom: ${props => props.theme.spacing.xs};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`

const EditTimeInput = styled.input`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.sm};
  padding: ${props => props.theme.spacing.xs};
  font-size: ${props => props.theme.fontSize.xs};
  width: 80px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`

const EmptyState = styled.div`
  padding: ${props => props.theme.spacing.xxl};
  text-align: center;
  color: ${props => props.theme.colors.textTertiary};
`

const EmptyStateTitle = styled.h3`
  font-size: ${props => props.theme.fontSize.lg};
  font-weight: ${props => props.theme.fontWeight.medium};
  color: ${props => props.theme.colors.textSecondary};
  margin: 0 0 ${props => props.theme.spacing.md} 0;
`

const EmptyStateMessage = styled.p`
  margin: 0;
  line-height: 1.5;
`

interface TaskCalendarProps {
  scheduleDate: string
  tasks: Task[]
  timeBlocks: TimeBlock[]
  onTaskToggle: (taskId: string) => void
  onTaskEdit: (task: Task, timeBlock: TimeBlock) => void
  onTaskDelete: (taskId: string) => void
}

const TaskCalendar: React.FC<TaskCalendarProps> = ({
  scheduleDate,
  tasks,
  timeBlocks,
  onTaskToggle,
  onTaskEdit,
  onTaskDelete
}) => {
  const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null)
  const [editTitle, setEditTitle] = React.useState('')
  const [editStartTime, setEditStartTime] = React.useState('')
  const [editEndTime, setEditEndTime] = React.useState('')
  // Generate time slots from 6 AM to 11 PM (17 hours)
  const timeSlots = []
  for (let hour = 6; hour <= 22; hour++) {
    timeSlots.push(hour)
  }

  const slotHeight = 60 // pixels per hour

  // Calculate task block positions
  const getTaskPosition = (timeBlock: TimeBlock) => {
    const [hours, minutes] = timeBlock.startTime.split(':').map(Number)
    const totalMinutes = hours * 60 + minutes
    const startMinutes = 6 * 60 // 6 AM
    const relativeMinutes = totalMinutes - startMinutes

    const top = (relativeMinutes / 60) * slotHeight
    const height = (timeBlock.duration / 60) * slotHeight

    return { top, height }
  }

  const getTaskColor = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task) return '#9AA0A6'

    // Color based on task content
    const content = task.content.toLowerCase()
    if (content.includes('work') || content.includes('meeting')) {
      return '#4285F4'
    } else if (content.includes('exercise') || content.includes('workout')) {
      return '#34C759'
    } else if (content.includes('breakfast') || content.includes('lunch') || content.includes('dinner')) {
      return '#FF9500'
    } else if (content.includes('reading') || content.includes('study')) {
      return '#AF52DE'
    }
    return '#9AA0A6'
  }

  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM'
    if (hour < 12) return `${hour} AM`
    if (hour === 12) return '12 PM'
    return `${hour - 12} PM`
  }

  const checkTaskOverlap = (timeBlock: TimeBlock): boolean => {
    return timeBlocks.some(other => {
      if (other.id === timeBlock.id) return false // Don't check against itself

      const block1Start = timeBlock.startTime
      const block1End = timeBlock.endTime
      const block2Start = other.startTime
      const block2End = other.endTime

      // Check if time ranges overlap
      return (block1Start < block2End && block1End > block2Start)
    })
  }

  const startEditing = (task: Task, timeBlock: TimeBlock) => {
    setEditingTaskId(task.id)
    setEditTitle(task.content)
    setEditStartTime(timeBlock.startTime)
    setEditEndTime(timeBlock.endTime)
  }

  const saveEdit = () => {
    if (!editingTaskId) return

    // Validate times
    if (!editStartTime || !editEndTime) {
      alert('Please enter both start and end times')
      return
    }

    const startDateTime = dayjs(`${scheduleDate} ${editStartTime}`)
    const endDateTime = dayjs(`${scheduleDate} ${editEndTime}`)
    const durationMinutes = endDateTime.diff(startDateTime, 'minute')

    if (durationMinutes <= 0) {
      alert('End time must be after start time')
      return
    }

    if (!editTitle.trim()) {
      alert('Task title cannot be empty')
      return
    }

    const task = tasks.find(t => t.id === editingTaskId)
    const timeBlock = timeBlocks.find(tb => tb.taskId === editingTaskId)

    if (task && timeBlock) {
      const updatedTask = { ...task, content: editTitle.trim(), time: durationMinutes }

      const updatedTimeBlock = {
        ...timeBlock,
        startTime: editStartTime,
        endTime: editEndTime,
        duration: durationMinutes
      }

      onTaskEdit(updatedTask, updatedTimeBlock)
    }

    setEditingTaskId(null)
    setEditTitle('')
    setEditStartTime('')
    setEditEndTime('')
  }

  const cancelEdit = () => {
    setEditingTaskId(null)
    setEditTitle('')
    setEditStartTime('')
    setEditEndTime('')
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEdit()
    } else if (e.key === 'Escape') {
      cancelEdit()
    }
  }

  return (
    <CalendarContainer>
      <CalendarHeader>
        <HeaderTitle>
          <Clock size={20} />
          {dayjs(scheduleDate).format('dddd, MMMM D, YYYY')}
        </HeaderTitle>
      </CalendarHeader>

      <CalendarGrid>
        <TimeColumn>
          {timeSlots.map(hour => (
            <TimeSlot key={hour} height={slotHeight}>
              {formatHour(hour)}
            </TimeSlot>
          ))}
        </TimeColumn>

        <ScheduleColumn>
          {timeSlots.map(hour => (
            <HourSlot key={hour} height={slotHeight} />
          ))}

          {timeBlocks.map(timeBlock => {
            const task = tasks.find(t => t.id === timeBlock.taskId)
            if (!task) return null

            const { top, height } = getTaskPosition(timeBlock)
            const color = getTaskColor(timeBlock.taskId)

            return (
              <TaskBlock
                key={timeBlock.id}
                top={top}
                height={height}
                color={color}
                isCompleted={timeBlock.isCompleted}
                hasOverlap={checkTaskOverlap(timeBlock)}
              >
                <TaskBlockContent>
                  {editingTaskId === task.id ? (
                    <div>
                      <EditInput
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Task name"
                        autoFocus
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
                        <Clock size={10} />
                        <EditTimeInput
                          type="time"
                          value={editStartTime}
                          onChange={(e) => setEditStartTime(e.target.value)}
                          style={{ width: '65px', fontSize: '11px' }}
                        />
                        <span>-</span>
                        <EditTimeInput
                          type="time"
                          value={editEndTime}
                          min={editStartTime}
                          onChange={(e) => setEditEndTime(e.target.value)}
                          style={{ width: '65px', fontSize: '11px' }}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <TaskBlockTitle>
                        {task.content}
                      </TaskBlockTitle>
                      <TaskBlockTime>
                        <Clock size={12} />
                        {timeBlock.startTime} - {timeBlock.endTime}
                      </TaskBlockTime>
                    </>
                  )}
                </TaskBlockContent>

                <TaskBlockActions>
                  {editingTaskId === task.id ? (
                    <>
                      <BlockActionButton
                        variant="save"
                        onClick={(e) => {
                          e.stopPropagation()
                          saveEdit()
                        }}
                      >
                        ✓
                      </BlockActionButton>
                      <BlockActionButton
                        variant="cancel"
                        onClick={(e) => {
                          e.stopPropagation()
                          cancelEdit()
                        }}
                      >
                        ✕
                      </BlockActionButton>
                    </>
                  ) : (
                    <>
                      <BlockActionButton
                        variant="complete"
                        onClick={(e) => {
                          e.stopPropagation()
                          onTaskToggle(task.id)
                        }}
                      >
                        {timeBlock.isCompleted ? <CheckCircle size={14} /> : <Circle size={14} />}
                      </BlockActionButton>
                      <BlockActionButton
                        variant="edit"
                        onClick={(e) => {
                          e.stopPropagation()
                          startEditing(task, timeBlock)
                        }}
                      >
                        <Edit2 size={14} />
                      </BlockActionButton>
                      <BlockActionButton
                        variant="delete"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (window.confirm(`Are you sure you want to delete "${task.content}"?`)) {
                            onTaskDelete(task.id)
                          }
                        }}
                      >
                        <Trash2 size={14} />
                      </BlockActionButton>
                    </>
                  )}
                </TaskBlockActions>
              </TaskBlock>
            )
          })}

          {timeBlocks.length === 0 && (
            <EmptyState>
              <EmptyStateTitle>No tasks scheduled</EmptyStateTitle>
              <EmptyStateMessage>
                Add your first task using the form above. Tasks will appear as colored blocks on this calendar.
              </EmptyStateMessage>
            </EmptyState>
          )}
        </ScheduleColumn>
      </CalendarGrid>
    </CalendarContainer>
  )
}

export default TaskCalendar
