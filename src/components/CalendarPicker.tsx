import React, { useState } from 'react'
import styled from 'styled-components'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import dayjs from 'dayjs'
import { Schedule } from '../types'

const CalendarContainer = styled.div`
  background-color: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.xl};
  max-width: 400px;
  margin: 0 auto;
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${props => props.theme.spacing.lg};
`

const MonthYear = styled.h2`
  font-size: ${props => props.theme.fontSize.lg};
  font-weight: ${props => props.theme.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin: 0;
  display: flex;
  align-items: center;

  svg {
    margin-right: ${props => props.theme.spacing.sm};
  }
`

const NavButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: ${props => props.theme.spacing.sm};
  border-radius: ${props => props.theme.borderRadius.sm};
  color: ${props => props.theme.colors.textSecondary};
  transition: all 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary};
    color: ${props => props.theme.colors.primary};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

const Weekdays = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: ${props => props.theme.spacing.xs};
  margin-bottom: ${props => props.theme.spacing.sm};
`

const Weekday = styled.div`
  text-align: center;
  font-size: ${props => props.theme.fontSize.sm};
  font-weight: ${props => props.theme.fontWeight.medium};
  color: ${props => props.theme.colors.textSecondary};
  padding: ${props => props.theme.spacing.xs};
`

const DaysGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: ${props => props.theme.spacing.xs};
`

const DayCell = styled.button<{
  isToday?: boolean
  isSelected?: boolean
  hasSchedule?: boolean
  isPast?: boolean
  isCurrentMonth?: boolean
}>`
  aspect-ratio: 1;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  font-size: ${props => props.theme.fontSize.sm};
  font-weight: ${props => props.theme.fontWeight.medium};
  transition: all 0.2s ease;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;

  ${props => {
    if (!props.isCurrentMonth) {
      return `
        color: ${props.theme.colors.textTertiary};
        opacity: 0.5;
      `
    }

    if (props.isPast) {
      return `
        color: ${props.theme.colors.textTertiary};
        cursor: not-allowed;
        opacity: 0.6;
      `
    }

    if (props.isSelected) {
      return `
        background-color: ${props.theme.colors.primary};
        color: white;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      `
    }

    if (props.hasSchedule) {
      return `
        background-color: ${props.theme.colors.success}20;
        color: ${props.theme.colors.success};
        border: 2px solid ${props.theme.colors.success};
      `
    }

    if (props.isToday) {
      return `
        background-color: ${props.theme.colors.primaryLight};
        color: ${props.theme.colors.primary};
        border: 2px solid ${props.theme.colors.primary};
      `
    }

    return `
      color: ${props.theme.colors.text};
      &:hover {
        background-color: ${props.theme.colors.backgroundSecondary};
      }
    `
  }}
`

const ScheduleIndicator = styled.div`
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 6px;
  height: 6px;
  background-color: ${props => props.theme.colors.success};
  border-radius: 50%;
`

const Legend = styled.div`
  margin-top: ${props => props.theme.spacing.lg};
  display: flex;
  flex-wrap: wrap;
  gap: ${props => props.theme.spacing.md};
  justify-content: center;
`

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.xs};
  font-size: ${props => props.theme.fontSize.sm};
  color: ${props => props.theme.colors.textSecondary};
`

const LegendDot = styled.div<{ color: string }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: ${props => props.color};
`

const Instructions = styled.p`
  text-align: center;
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.fontSize.sm};
  margin-bottom: ${props => props.theme.spacing.lg};
  line-height: 1.5;
`

interface CalendarPickerProps {
  onDateSelect: (date: string) => void
  existingSchedules: Schedule[]
}

const CalendarPicker: React.FC<CalendarPickerProps> = ({
  onDateSelect,
  existingSchedules
}) => {
  const [currentDate, setCurrentDate] = useState(dayjs())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const today = dayjs()
  const startOfMonth = currentDate.startOf('month')
  const endOfMonth = currentDate.endOf('month')
  const startDate = startOfMonth.startOf('week')
  const endDate = endOfMonth.endOf('week')

  // Create schedule lookup for quick checking
  const scheduleDates = new Set(
    existingSchedules.map(schedule => schedule.date)
  )

  const days = []
  let day = startDate

  while (day.isBefore(endDate) || day.isSame(endDate, 'day')) {
    days.push(day)
    day = day.add(1, 'day')
  }

  const handlePrevMonth = () => {
    setCurrentDate(currentDate.subtract(1, 'month'))
  }

  const handleNextMonth = () => {
    setCurrentDate(currentDate.add(1, 'month'))
  }

  const handleDateClick = (date: dayjs.Dayjs) => {
    const dateString = date.format('YYYY-MM-DD')

    // Don't allow selecting past dates
    if (date.isBefore(today, 'day')) {
      return
    }

    setSelectedDate(dateString)
    onDateSelect(dateString)
  }

  const isPast = (date: dayjs.Dayjs) => {
    return date.isBefore(today, 'day')
  }

  const isCurrentMonth = (date: dayjs.Dayjs) => {
    return date.isSame(currentDate, 'month')
  }

  const hasSchedule = (date: dayjs.Dayjs) => {
    return scheduleDates.has(date.format('YYYY-MM-DD'))
  }

  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <CalendarContainer>
      <Instructions>
        Select a date to create or view your schedule. Green dates already have schedules.
      </Instructions>

      <Header>
        <NavButton onClick={handlePrevMonth}>
          <ChevronLeft size={20} />
        </NavButton>

        <MonthYear>
          <Calendar size={20} />
          {currentDate.format('MMMM YYYY')}
        </MonthYear>

        <NavButton onClick={handleNextMonth}>
          <ChevronRight size={20} />
        </NavButton>
      </Header>

      <Weekdays>
        {weekdayNames.map(day => (
          <Weekday key={day}>{day}</Weekday>
        ))}
      </Weekdays>

      <DaysGrid>
        {days.map(day => {
          const dateString = day.format('YYYY-MM-DD')
          const isToday = day.isSame(today, 'day')
          const isSelected = selectedDate === dateString
          const dayHasSchedule = hasSchedule(day)
          const dayIsPast = isPast(day)
          const dayIsCurrentMonth = isCurrentMonth(day)

          return (
            <DayCell
              key={dateString}
              isToday={isToday}
              isSelected={isSelected}
              hasSchedule={dayHasSchedule}
              isPast={dayIsPast}
              isCurrentMonth={dayIsCurrentMonth}
              onClick={() => handleDateClick(day)}
              disabled={dayIsPast}
            >
              {day.date()}
              {dayHasSchedule && <ScheduleIndicator />}
            </DayCell>
          )
        })}
      </DaysGrid>

      <Legend>
        <LegendItem>
          <LegendDot color="#4285F4" />
          Today
        </LegendItem>
        <LegendItem>
          <LegendDot color="#34C759" />
          Has Schedule
        </LegendItem>
        <LegendItem>
          <LegendDot color="#9AA0A6" />
          Available
        </LegendItem>
      </Legend>
    </CalendarContainer>
  )
}

export default CalendarPicker
