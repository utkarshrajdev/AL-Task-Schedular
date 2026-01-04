import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { Calendar } from 'lucide-react'
import CalendarPicker from '../components/CalendarPicker'
import { Schedule } from '../types'
import { scheduleOperations } from '../utils/database'

const WelcomeContainer = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: ${props => props.theme.spacing.xl};
  overflow: auto;
`

const CalendarSection = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: ${props => props.theme.spacing.lg} 0;
`

const WelcomePage: React.FC = () => {
  const navigate = useNavigate()
  const [existingSchedules, setExistingSchedules] = useState<Schedule[]>([])

  useEffect(() => {
    loadExistingSchedules()
  }, [])

  const loadExistingSchedules = async () => {
    try {
      const schedules = await scheduleOperations.getAll()
      setExistingSchedules(schedules)
    } catch (error) {
      console.error('Failed to load schedules:', error)
    } finally {
      // Loading completed
    }
  }

  const handleDateSelect = async (selectedDate: string) => {
    try {
      // Check if schedule already exists for this date
      const existingSchedule = existingSchedules.find(
        schedule => schedule.date === selectedDate
      )

      if (existingSchedule) {
        // Load existing schedule
        navigate(`/schedule/${existingSchedule.id}`)
      } else {
        // Create new schedule for selected date
        const today = new Date()
        const dateObj = new Date(selectedDate)

        const newSchedule: Schedule = {
          id: crypto.randomUUID(),
          title: `Schedule for ${dateObj.toLocaleDateString()}`,
          date: selectedDate,
          tasks: [],
          timeBlocks: [],
          status: 'draft',
          createdAt: today,
          updatedAt: today,
          totalEstimatedTime: 0,
        }

        const scheduleId = await scheduleOperations.create(newSchedule)
        console.log('Created new schedule with ID:', scheduleId)

        // Refresh the schedules list
        await loadExistingSchedules()

        // Navigate to the new schedule
        navigate(`/schedule/${newSchedule.id}`)
      }
    } catch (error) {
      console.error('Failed to handle date selection:', error)
      alert('Failed to create or load schedule. Please try again.')
    }
  }

  return (
    <WelcomeContainer>
      <CalendarSection>
        <CalendarPicker
          onDateSelect={handleDateSelect}
          existingSchedules={existingSchedules}
        />
      </CalendarSection>
    </WelcomeContainer>
  )
}

export default WelcomePage
