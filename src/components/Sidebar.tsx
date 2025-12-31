import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import styled from 'styled-components'
import {
  Calendar,
  Settings,
  Home,
  Archive,
  ChevronRight,
  ChevronDown
} from 'lucide-react'
import { Schedule } from '../types'
import { db } from '../utils/database'

const SidebarContainer = styled.div`
  width: 280px;
  background-color: ${props => props.theme.colors.background};
  border-right: 1px solid ${props => props.theme.colors.border};
  display: flex;
  flex-direction: column;
  padding: ${props => props.theme.spacing.md};
  overflow-y: auto;
`

const Logo = styled.div`
  font-size: ${props => props.theme.fontSize.xl};
  font-weight: ${props => props.theme.fontWeight.bold};
  color: ${props => props.theme.colors.primary};
  margin-bottom: ${props => props.theme.spacing.lg};
  padding: ${props => props.theme.spacing.sm};
  text-align: center;
`

const NavItem = styled.div<{ active?: boolean }>`
  display: flex;
  align-items: center;
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  margin-bottom: ${props => props.theme.spacing.xs};
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  transition: all 0.2s ease;
  color: ${props => props.active ? props.theme.colors.primary : props.theme.colors.text};

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary};
  }

  svg {
    margin-right: ${props => props.theme.spacing.sm};
  }
`

const Section = styled.div`
  margin-bottom: ${props => props.theme.spacing.lg};
`

const SectionHeader = styled.div<{ expanded: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${props => props.theme.spacing.sm} 0;
  font-weight: ${props => props.theme.fontWeight.semibold};
  cursor: pointer;
  color: ${props => props.theme.colors.textSecondary};

  svg {
    transition: transform 0.2s ease;
    transform: ${props => props.expanded ? 'rotate(90deg)' : 'rotate(0deg)'};
  }
`

const SectionContent = styled.div<{ expanded: boolean }>`
  max-height: ${props => props.expanded ? '500px' : '0'};
  overflow: hidden;
  transition: max-height 0.3s ease;
`

const ScheduleItem = styled.div<{ active?: boolean }>`
  display: flex;
  align-items: center;
  padding: ${props => props.theme.spacing.xs} ${props => props.theme.spacing.md};
  margin-left: ${props => props.theme.spacing.md};
  border-radius: ${props => props.theme.borderRadius.sm};
  cursor: pointer;
  transition: all 0.2s ease;
  color: ${props => props.active ? props.theme.colors.primary : props.theme.colors.textSecondary};
  font-size: ${props => props.theme.fontSize.sm};

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary};
  }

  svg {
    margin-right: ${props => props.theme.spacing.sm};
    width: 14px;
    height: 14px;
  }
`


const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [sections, setSections] = useState({
    schedules: true,
    archived: false,
  })

  useEffect(() => {
    loadSchedules()
  }, [])

  const loadSchedules = async () => {
    try {
      const allSchedules = await db.schedules.toArray()
      setSchedules(allSchedules)
    } catch (error) {
      console.error('Failed to load schedules:', error)
    }
  }

  const toggleSection = (section: keyof typeof sections) => {
    setSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }


  const getSchedulesByStatus = (status: Schedule['status']) => {
    return schedules.filter(schedule => schedule.status === status)
  }

  const isScheduleActive = (scheduleId: string) => {
    return location.pathname === `/schedule/${scheduleId}`
  }

  return (
    <SidebarContainer>
      <Logo>AI Task Scheduler</Logo>


      <Section>
        <NavItem
          active={location.pathname === '/'}
          onClick={() => navigate('/')}
        >
          <Home size={16} />
          Quick Start
        </NavItem>

        <NavItem
          active={location.pathname === '/settings'}
          onClick={() => navigate('/settings')}
        >
          <Settings size={16} />
          Settings
        </NavItem>
      </Section>

      <Section>
        <SectionHeader
          expanded={sections.schedules}
          onClick={() => toggleSection('schedules')}
        >
          <span>My Schedules</span>
          {sections.schedules ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </SectionHeader>
        <SectionContent expanded={sections.schedules}>
          {getSchedulesByStatus('draft').map(schedule => (
            <ScheduleItem
              key={schedule.id}
              active={isScheduleActive(schedule.id)}
              onClick={() => navigate(`/schedule/${schedule.id}`)}
            >
              <Calendar size={14} />
              {schedule.title}
            </ScheduleItem>
          ))}
          {getSchedulesByStatus('active').map(schedule => (
            <ScheduleItem
              key={schedule.id}
              active={isScheduleActive(schedule.id)}
              onClick={() => navigate(`/schedule/${schedule.id}`)}
            >
              <Calendar size={14} />
              {schedule.title} (Active)
            </ScheduleItem>
          ))}
          {getSchedulesByStatus('completed').map(schedule => (
            <ScheduleItem
              key={schedule.id}
              active={isScheduleActive(schedule.id)}
              onClick={() => navigate(`/schedule/${schedule.id}`)}
            >
              <Calendar size={14} />
              {schedule.title} (Done)
            </ScheduleItem>
          ))}
        </SectionContent>
      </Section>

      <Section>
        <SectionHeader
          expanded={sections.archived}
          onClick={() => toggleSection('archived')}
        >
          <span>Past Plans</span>
          {sections.archived ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </SectionHeader>
        <SectionContent expanded={sections.archived}>
          {getSchedulesByStatus('archived').map(schedule => (
            <ScheduleItem
              key={schedule.id}
              active={isScheduleActive(schedule.id)}
              onClick={() => navigate(`/schedule/${schedule.id}`)}
            >
              <Archive size={14} />
              {schedule.title}
            </ScheduleItem>
          ))}
        </SectionContent>
      </Section>
    </SidebarContainer>
  )
}

export default Sidebar
