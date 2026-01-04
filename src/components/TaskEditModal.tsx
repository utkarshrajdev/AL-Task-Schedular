import React, { useEffect } from 'react'
import styled from 'styled-components'
import { X, Save, Trash2, Clock } from 'lucide-react'
import { Task, TimeBlock } from '../types'
import dayjs from 'dayjs'

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: ${props => props.theme.spacing.md};
`

const ModalContainer = styled.div`
  background-color: ${props => props.theme.colors.background};
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.lg};
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
`

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${props => props.theme.spacing.lg};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`

const ModalTitle = styled.h2`
  font-size: ${props => props.theme.fontSize.lg};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin: 0;
`

const CloseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: ${props => props.theme.spacing.xs};
  border-radius: ${props => props.theme.borderRadius.sm};
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary};
    color: ${props => props.theme.colors.text};
  }

  svg {
    width: 20px;
    height: 20px;
  }
`

const ModalBody = styled.div`
  padding: ${props => props.theme.spacing.lg};
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.lg};
`

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.sm};
`

const Label = styled.label`
  font-weight: ${props => props.theme.fontWeight.medium};
  color: ${props => props.theme.colors.text};
  font-size: ${props => props.theme.fontSize.sm};
`

const Input = styled.input`
  padding: ${props => props.theme.spacing.md};
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.fontSize.md};
  background-color: ${props => props.theme.colors.background};
  width: 100%;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primaryLight};
  }

  &::placeholder {
    color: ${props => props.theme.colors.textTertiary};
  }
`

const TimeInputGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
`

const TimeInput = styled(Input)`
  flex: 1;
`

const TimeSeparator = styled.span`
  color: ${props => props.theme.colors.textSecondary};
  font-weight: ${props => props.theme.fontWeight.medium};
`

const ModalFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${props => props.theme.spacing.lg};
  border-top: 1px solid ${props => props.theme.colors.border};
  gap: ${props => props.theme.spacing.md};
`

const FooterLeft = styled.div`
  flex: 1;
`

const FooterRight = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.sm};
`

const Button = styled.button<{ variant?: 'primary' | 'danger' | 'secondary' }>`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.xs};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.lg};
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-weight: ${props => props.theme.fontWeight.medium};
  font-size: ${props => props.theme.fontSize.sm};
  cursor: pointer;
  transition: all 0.2s ease;

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background-color: ${props.theme.colors.primary};
          color: white;
          &:hover {
            background-color: ${props.theme.colors.primaryHover};
          }
          &:disabled {
            background-color: ${props.theme.colors.textTertiary};
            cursor: not-allowed;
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

  svg {
    width: 16px;
    height: 16px;
  }
`

interface TaskEditModalProps {
  task: Task | null
  timeBlock: TimeBlock | null
  isOpen: boolean
  onClose: () => void
  onSave: (task: Task, timeBlock: TimeBlock) => void
  onDelete: (taskId: string) => void
  scheduleDate: string
}

const TaskEditModal: React.FC<TaskEditModalProps> = ({
  task,
  timeBlock,
  isOpen,
  onClose,
  onSave,
  onDelete,
  scheduleDate
}) => {
  const [taskName, setTaskName] = React.useState('')
  const [startTime, setStartTime] = React.useState('')
  const [endTime, setEndTime] = React.useState('')

  useEffect(() => {
    if (task && timeBlock) {
      setTaskName(task.content)
      setStartTime(timeBlock.startTime)
      setEndTime(timeBlock.endTime)
    }
  }, [task, timeBlock, isOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen || !task || !timeBlock) return null

  const handleSave = () => {
    if (!taskName.trim()) {
      alert('Task name cannot be empty')
      return
    }

    if (!startTime || !endTime) {
      alert('Please enter both start and end times')
      return
    }

    const startDateTime = dayjs(`${scheduleDate} ${startTime}`)
    const endDateTime = dayjs(`${scheduleDate} ${endTime}`)
    const durationMinutes = endDateTime.diff(startDateTime, 'minute')

    if (durationMinutes <= 0) {
      alert('End time must be after start time')
      return
    }

    const updatedTask: Task = {
      ...task,
      content: taskName.trim(),
      time: durationMinutes,
      updatedAt: new Date()
    }

    const updatedTimeBlock: TimeBlock = {
      ...timeBlock,
      startTime,
      endTime,
      duration: durationMinutes
    }

    onSave(updatedTask, updatedTimeBlock)
    onClose()
  }

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${task.content}"?`)) {
      onDelete(task.id)
      onClose()
    }
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <ModalOverlay onClick={handleOverlayClick}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Edit Task</ModalTitle>
          <CloseButton onClick={onClose} title="Close (Esc)">
            <X size={20} />
          </CloseButton>
        </ModalHeader>

        <ModalBody>
          <FormGroup>
            <Label htmlFor="taskName">Task Name</Label>
            <Input
              id="taskName"
              type="text"
              placeholder="Enter task name..."
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSave()
                }
              }}
            />
          </FormGroup>

          <FormGroup>
            <Label>
              <Clock size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Time
            </Label>
            <TimeInputGroup>
              <TimeInput
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
              <TimeSeparator>to</TimeSeparator>
              <TimeInput
                type="time"
                value={endTime}
                min={startTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </TimeInputGroup>
          </FormGroup>
        </ModalBody>

        <ModalFooter>
          <FooterLeft>
            <Button variant="danger" onClick={handleDelete}>
              <Trash2 size={16} />
              Delete
            </Button>
          </FooterLeft>
          <FooterRight>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              <Save size={16} />
              Save Changes
            </Button>
          </FooterRight>
        </ModalFooter>
      </ModalContainer>
    </ModalOverlay>
  )
}

export default TaskEditModal

