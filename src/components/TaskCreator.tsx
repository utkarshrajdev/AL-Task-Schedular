import React, { useState } from 'react'
import styled from 'styled-components'
import { Calendar, Clock, Plus, Lightbulb, Target } from 'lucide-react'
import { Task, TimeBlock } from '../types'
import dayjs from 'dayjs'

const TaskCreatorContainer = styled.div`
  background-color: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.xl};
  margin-bottom: ${props => props.theme.spacing.xl};
`

const Title = styled.h2`
  font-size: ${props => props.theme.fontSize.lg};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.lg};
  display: flex;
  align-items: center;

  svg {
    margin-right: ${props => props.theme.spacing.sm};
    color: ${props => props.theme.colors.primary};
  }
`

const TaskForm = styled.div`
  display: grid;
  gap: ${props => props.theme.spacing.lg};
  grid-template-columns: 1fr;
  margin-bottom: ${props => props.theme.spacing.xl};

  @media (min-width: 768px) {
    grid-template-columns: 3fr 1fr 1fr auto;
    align-items: end;
  }
`

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.sm};
`

const Label = styled.label`
  font-weight: ${props => props.theme.fontWeight.medium};
  color: ${props => props.theme.colors.text};
  font-size: ${props => props.theme.fontSize.sm};
`

const TaskInput = styled.input`
  padding: ${props => props.theme.spacing.md};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.fontSize.md};
  background-color: ${props => props.theme.colors.background};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 2px ${props => props.theme.colors.primaryLight};
  }

  &::placeholder {
    color: ${props => props.theme.colors.textTertiary};
  }
`


const TimeInput = styled.input`
  padding: ${props => props.theme.spacing.md};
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

const AddButton = styled.button`
  background-color: ${props => props.theme.colors.primary};
  color: white;
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.lg};
  border: none;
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

  @media (max-width: 767px) {
    width: 100%;
    justify-content: center;
  }
`

const QuickAddSection = styled.div`
  margin-bottom: ${props => props.theme.spacing.xl};
`

const QuickAddTitle = styled.h3`
  font-size: ${props => props.theme.fontSize.md};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.md};
`

const QuickAddButtons = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: ${props => props.theme.spacing.sm};
`

const QuickAddButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.md};
  background-color: ${props => props.theme.colors.backgroundSecondary};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  font-size: ${props => props.theme.fontSize.sm};
  transition: all 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.primaryLight};
    border-color: ${props => props.theme.colors.primary};
    color: ${props => props.theme.colors.primary};
  }

  svg {
    width: 16px;
    height: 16px;
  }
`

interface TaskCreatorProps {
  scheduleDate: string
  onTaskAdd: (task: Task, timeBlock: TimeBlock) => void | Promise<void>
}

const TaskCreator: React.FC<TaskCreatorProps> = ({ scheduleDate, onTaskAdd }) => {
  const [taskName, setTaskName] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('09:30')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleAddTask = async () => {
    if (!taskName.trim()) return

    setIsSubmitting(true)

    try {
      // Calculate duration from start and end times
      const startDateTime = dayjs(`${scheduleDate} ${startTime}`)
      const endDateTime = dayjs(`${scheduleDate} ${endTime}`)
      const durationMinutes = endDateTime.diff(startDateTime, 'minute')

      // Validate that end time is after start time
      if (durationMinutes <= 0) {
        alert('End time must be after start time')
        setIsSubmitting(false)
        return
      }

      // Create the task
      const task: Task = {
        id: crypto.randomUUID(),
        type: 'task',
        content: taskName.trim(),
        time: durationMinutes,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      // Create the time block
      const timeBlock: TimeBlock = {
        id: crypto.randomUUID(),
        taskId: task.id,
        startTime: startTime,
        endTime: endTime,
        duration: durationMinutes,
        isCompleted: false
      }

      onTaskAdd(task, timeBlock)

      // Reset form
      setTaskName('')
      setStartTime('09:00')
      setEndTime('09:30')

    } catch (error) {
      console.error('Error adding task:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleQuickAdd = (taskType: string) => {
    const taskTemplates = {
      'morning-routine': { name: 'Morning Routine', startTime: '08:00', endTime: '09:00' },
      'exercise': { name: 'Exercise', startTime: '07:00', endTime: '08:00' },
      'breakfast': { name: 'Breakfast', startTime: '08:30', endTime: '09:00' },
      'work-session': { name: 'Work Session', startTime: '09:00', endTime: '10:30' },
      'lunch': { name: 'Lunch', startTime: '12:30', endTime: '13:30' },
      'meeting': { name: 'Meeting', startTime: '14:00', endTime: '15:00' },
      'dinner': { name: 'Dinner', startTime: '19:00', endTime: '20:00' },
      'reading': { name: 'Reading', startTime: '20:00', endTime: '21:00' }
    }

    const template = taskTemplates[taskType as keyof typeof taskTemplates]
    if (template) {
      setTaskName(template.name)
      setStartTime(template.startTime)
      setEndTime(template.endTime)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && taskName.trim()) {
      handleAddTask()
    }
  }

  return (
    <TaskCreatorContainer>
      <Title>
        <Plus size={20} />
        Add New Task
      </Title>

      <TaskForm>
        <InputGroup>
          <Label htmlFor="taskName">Task Name</Label>
          <TaskInput
            id="taskName"
            type="text"
            placeholder="Enter your task..."
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            onKeyPress={handleKeyPress}
            autoFocus
          />
        </InputGroup>


        <InputGroup>
          <Label htmlFor="startTime">Start Time</Label>
          <TimeInput
            id="startTime"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </InputGroup>

        <InputGroup>
          <Label htmlFor="endTime">End Time</Label>
          <TimeInput
            id="endTime"
            type="time"
            value={endTime}
            min={startTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </InputGroup>

        <AddButton
          onClick={handleAddTask}
          disabled={!taskName.trim() || isSubmitting}
        >
          <Plus size={16} />
          {isSubmitting ? 'Adding...' : 'Add Task'}
        </AddButton>
      </TaskForm>

      <QuickAddSection>
        <QuickAddTitle>Quick Add:</QuickAddTitle>
        <QuickAddButtons>
        <QuickAddButton onClick={() => handleQuickAdd('morning-routine')}>
          <Calendar size={16} />
          Morning Routine
        </QuickAddButton>
        <QuickAddButton onClick={() => handleQuickAdd('exercise')}>
          <Target size={16} />
          Exercise
        </QuickAddButton>
        <QuickAddButton onClick={() => handleQuickAdd('breakfast')}>
          <Clock size={16} />
          Breakfast
        </QuickAddButton>
        <QuickAddButton onClick={() => handleQuickAdd('work-session')}>
          <Lightbulb size={16} />
          Work Session
        </QuickAddButton>
        <QuickAddButton onClick={() => handleQuickAdd('lunch')}>
          <Clock size={16} />
          Lunch
        </QuickAddButton>
        <QuickAddButton onClick={() => handleQuickAdd('meeting')}>
          <Calendar size={16} />
          Meeting
        </QuickAddButton>
        <QuickAddButton onClick={() => handleQuickAdd('dinner')}>
          <Clock size={16} />
          Dinner
        </QuickAddButton>
        <QuickAddButton onClick={() => handleQuickAdd('reading')}>
          <Lightbulb size={16} />
          Reading
        </QuickAddButton>
        </QuickAddButtons>
      </QuickAddSection>
    </TaskCreatorContainer>
  )
}

export default TaskCreator
