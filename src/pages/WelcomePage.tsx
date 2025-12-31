import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { Calendar, CheckSquare, Clock, Bell } from 'lucide-react'
import CalendarPicker from '../components/CalendarPicker'
import { Schedule } from '../types'
import { scheduleOperations } from '../utils/database'

const WelcomeContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
  padding: ${props => props.theme.spacing.xxl};
`

const Title = styled.h1`
  font-size: ${props => props.theme.fontSize.xxl};
  font-weight: ${props => props.theme.fontWeight.bold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.lg};
`

const Subtitle = styled.p`
  font-size: ${props => props.theme.fontSize.lg};
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: ${props => props.theme.spacing.xxl};
  line-height: 1.6;
`

const CalendarSection = styled.div`
  margin-bottom: ${props => props.theme.spacing.xxl};
`

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${props => props.theme.spacing.xl};
  margin-top: ${props => props.theme.spacing.xxl};
`

const FeatureCard = styled.div`
  background-color: ${props => props.theme.colors.backgroundSecondary};
  padding: ${props => props.theme.spacing.xl};
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  text-align: center;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: ${props => props.theme.shadows.md};
    transform: translateY(-2px);
  }
`

const FeatureIcon = styled.div`
  width: 64px;
  height: 64px;
  background-color: ${props => props.theme.colors.primaryLight};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${props => props.theme.spacing.md};
  color: ${props => props.theme.colors.primary};
`

const FeatureTitle = styled.h3`
  font-size: ${props => props.theme.fontSize.lg};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`

const FeatureDescription = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.5;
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

  const features = [
    {
      icon: <CheckSquare size={32} />,
      title: 'Block-Based Tasks',
      description: 'Create and organize your tasks using an intuitive block editor, just like Notion. Add sub-steps, facts, and motivations to stay focused.'
    },
    {
      icon: <Calendar size={32} />,
      title: 'Visual Timetable',
      description: 'Drag and drop your tasks into a visual timeline. See your entire day at a glance with color-coded time blocks.'
    },
    {
      icon: <Clock size={32} />,
      title: 'Smart Scheduling',
      description: 'Automatic time calculations and intelligent suggestions help you build realistic schedules that fit your day.'
    },
    {
      icon: <Bell size={32} />,
      title: 'Runtime Reminders',
      description: 'Get notified when it\'s time to start tasks, take breaks, or check your progress. Stay on track throughout your day.'
    }
  ]

  return (
    <WelcomeContainer>
      <Title>Welcome to AI Task Scheduler</Title>
      <Subtitle>
        Take control of your productivity with our Notion-inspired task scheduling app.
        Manually create, organize, and execute your daily plans with intelligent reminders and progress tracking.
      </Subtitle>

      <CalendarSection>
        <CalendarPicker
          onDateSelect={handleDateSelect}
          existingSchedules={existingSchedules}
        />
      </CalendarSection>

      <FeaturesGrid>
        {features.map((feature, index) => (
          <FeatureCard key={index}>
            <FeatureIcon>
              {feature.icon}
            </FeatureIcon>
            <FeatureTitle>{feature.title}</FeatureTitle>
            <FeatureDescription>{feature.description}</FeatureDescription>
          </FeatureCard>
        ))}
      </FeaturesGrid>
    </WelcomeContainer>
  )
}

export default WelcomePage
