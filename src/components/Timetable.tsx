import React, { useState, useMemo } from 'react'
import styled from 'styled-components'
import { Clock, Plus } from 'lucide-react'
import { Task, TimeBlock } from '../types'

const TimetableContainer = styled.div`
  background-color: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
`

const TimetableHeader = styled.div`
  display: flex;
  background-color: ${props => props.theme.colors.backgroundSecondary};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  padding: ${props => props.theme.spacing.md};
`

const TimeColumn = styled.div`
  width: 80px;
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.fontSize.sm};
`

const DayColumn = styled.div`
  flex: 1;
  text-align: center;
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
`

const TimetableGrid = styled.div`
  display: flex;
  min-height: 600px;
`

const TimeLabels = styled.div`
  width: 80px;
  background-color: ${props => props.theme.colors.backgroundSecondary};
  border-right: 1px solid ${props => props.theme.colors.border};
`

const TimeSlot = styled.div<{ height: number }>`
  height: ${props => props.height}px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${props => props.theme.spacing.xs};
  border-bottom: 1px solid ${props => props.theme.colors.borderLight};
  font-size: ${props => props.theme.fontSize.sm};
  color: ${props => props.theme.colors.textTertiary};
  font-weight: ${props => props.theme.fontWeight.medium};
`

const DayGrid = styled.div`
  flex: 1;
  position: relative;
`

const HourSlot = styled.div<{ height: number }>`
  height: ${props => props.height}px;
  border-bottom: 1px solid ${props => props.theme.colors.borderLight};
  position: relative;

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary}40;
  }
`

const TimeBlockItem = styled.div<{
  top: number
  height: number
  color: string
  isCompleted?: boolean
  isCurrent?: boolean
}>`
  position: absolute;
  left: 4px;
  right: 4px;
  top: ${props => props.top}px;
  height: ${props => props.height}px;
  background-color: ${props => props.color}20;
  border: 2px solid ${props => props.color};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.sm};
  cursor: pointer;
  transition: all 0.2s ease;
  overflow: hidden;

  ${props => props.isCompleted && `
    background-color: ${props.theme.colors.success}20;
    border-color: ${props.theme.colors.success};
  `}

  ${props => props.isCurrent && `
    box-shadow: 0 0 0 2px ${props.theme.colors.warning};
    border-color: ${props.theme.colors.warning};
  `}

  &:hover {
    transform: translateY(-1px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`

const BlockTitle = styled.div`
  font-size: ${props => props.theme.fontSize.sm};
  font-weight: ${props => props.theme.fontWeight.medium};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.xs};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const BlockTime = styled.div`
  font-size: ${props => props.theme.fontSize.xs};
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  align-items: center;

  svg {
    margin-right: ${props => props.theme.spacing.xs};
  }
`

const EmptySlot = styled.div<{ height: number }>`
  height: ${props => props.height}px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.textTertiary};
  font-size: ${props => props.theme.fontSize.sm};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.primaryLight}40;
    color: ${props => props.theme.colors.primary};
  }

  svg {
    margin-right: ${props => props.theme.spacing.xs};
  }
`

interface TimetableProps {
  tasks: Task[]
  timeBlocks: TimeBlock[]
  onTimeBlocksChange: (timeBlocks: TimeBlock[]) => void
  selectedBlockId?: string
  onBlockSelect?: (blockId: string) => void
}

const Timetable: React.FC<TimetableProps> = ({
  tasks,
  timeBlocks,
  onTimeBlocksChange,
  selectedBlockId,
  onBlockSelect
}) => {
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null)

  // Generate time slots from 8 AM to 10 PM in 30-minute intervals
  const timeSlots = useMemo(() => {
    const slots = []
    for (let hour = 8; hour <= 22; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`)
      if (hour < 22) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`)
      }
    }
    return slots
  }, [])

  const slotHeight = 60 // pixels per hour slot

  const getTaskColor = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task) return '#9AA0A6'

    // Color based on task type or content keywords
    if (task.content.toLowerCase().includes('dsa') || task.content.toLowerCase().includes('algorithm')) {
      return '#4285F4'
    } else if (task.content.toLowerCase().includes('job') || task.content.toLowerCase().includes('apply')) {
      return '#34C759'
    } else if (task.content.toLowerCase().includes('learn') || task.content.toLowerCase().includes('study')) {
      return '#FF9500'
    }
    return '#9AA0A6'
  }

  const getTimeSlotIndex = (time: string) => {
    return timeSlots.indexOf(time)
  }

  const getTimeFromIndex = (index: number) => {
    return timeSlots[index] || '08:00'
  }


  const handleDragOver = (e: React.DragEvent, slotTime: string) => {
    e.preventDefault()
    setDragOverSlot(slotTime)
  }

  const handleDragLeave = () => {
    setDragOverSlot(null)
  }

  const handleDrop = (e: React.DragEvent, slotTime: string) => {
    e.preventDefault()
    setDragOverSlot(null)

    if (!draggedTask) return

    // Calculate duration based on task time or default to 30 minutes
    const duration = draggedTask.time || 30
    const durationSlots = Math.ceil(duration / 30) // 30-minute slots

    const startIndex = getTimeSlotIndex(slotTime)
    const endIndex = Math.min(startIndex + durationSlots, timeSlots.length - 1)
    const endTime = getTimeFromIndex(endIndex)

    // Create new time block
    const newTimeBlock: TimeBlock = {
      id: crypto.randomUUID(),
      taskId: draggedTask.id,
      startTime: slotTime,
      endTime: endTime,
      duration: duration,
      isCompleted: false
    }

    // Check for conflicts and adjust
    const adjustedBlocks = resolveTimeConflicts([...timeBlocks, newTimeBlock])
    onTimeBlocksChange(adjustedBlocks)
    setDraggedTask(null)
  }

  const resolveTimeConflicts = (blocks: TimeBlock[]): TimeBlock[] => {
    // Sort blocks by start time
    blocks.sort((a, b) => a.startTime.localeCompare(b.startTime))

    const resolved: TimeBlock[] = []

    for (const block of blocks) {
      let adjustedBlock = { ...block }
      let hasConflict = true

      while (hasConflict) {
        hasConflict = false

        for (const existingBlock of resolved) {
          if (blocksOverlap(adjustedBlock, existingBlock)) {
            // Move the block to the next available slot
            const currentIndex = getTimeSlotIndex(adjustedBlock.startTime)
            const nextIndex = currentIndex + Math.ceil(adjustedBlock.duration / 30)
            if (nextIndex >= timeSlots.length) {
              // Can't fit, skip this block
              adjustedBlock = null!
              break
            }
            adjustedBlock.startTime = getTimeFromIndex(nextIndex)
            adjustedBlock.endTime = getTimeFromIndex(nextIndex + Math.ceil(adjustedBlock.duration / 30))
            hasConflict = true
            break
          }
        }
      }

      if (adjustedBlock) {
        resolved.push(adjustedBlock)
      }
    }

    return resolved
  }

  const blocksOverlap = (block1: TimeBlock, block2: TimeBlock): boolean => {
    return block1.startTime < block2.endTime && block2.startTime < block1.endTime
  }

  const getBlockPosition = (block: TimeBlock) => {
    const startIndex = getTimeSlotIndex(block.startTime)
    const durationSlots = Math.ceil(block.duration / 30)
    const top = startIndex * (slotHeight / 2) // Each slot is 30 minutes, so half height
    const height = durationSlots * (slotHeight / 2)
    return { top, height }
  }

  const renderTimeBlocks = () => {
    return timeBlocks.map(block => {
      const task = tasks.find(t => t.id === block.taskId)
      if (!task) return null

      const { top, height } = getBlockPosition(block)
      const color = getTaskColor(block.taskId)

      return (
        <TimeBlockItem
          key={block.id}
          top={top}
          height={height}
          color={color}
          isCompleted={block.isCompleted}
          isCurrent={selectedBlockId === block.id}
          onClick={() => onBlockSelect?.(block.id)}
        >
          <BlockTitle>{task.content || 'Untitled Task'}</BlockTitle>
          <BlockTime>
            <Clock size={10} />
            {block.startTime} - {block.endTime}
          </BlockTime>
        </TimeBlockItem>
      )
    })
  }

  return (
    <TimetableContainer>
      <TimetableHeader>
        <TimeColumn>Time</TimeColumn>
        <DayColumn>Schedule</DayColumn>
      </TimetableHeader>

      <TimetableGrid>
        <TimeLabels>
          {timeSlots.map((time, index) => (
            <TimeSlot key={time} height={slotHeight / 2}>
              {index % 2 === 0 ? time : ''}
            </TimeSlot>
          ))}
        </TimeLabels>

        <DayGrid>
          {timeSlots.map(time => (
            <HourSlot
              key={time}
              height={slotHeight / 2}
              onDragOver={(e) => handleDragOver(e, time)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, time)}
            >
              {dragOverSlot === time && (
                <EmptySlot height={slotHeight / 2}>
                  <Plus size={14} />
                  Drop task here
                </EmptySlot>
              )}
            </HourSlot>
          ))}

          {renderTimeBlocks()}
        </DayGrid>
      </TimetableGrid>
    </TimetableContainer>
  )
}

export default Timetable
