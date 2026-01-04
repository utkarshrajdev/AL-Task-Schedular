import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import styled from 'styled-components'
import { Settings, Home } from 'lucide-react'

const SidebarContainer = styled.div`
  width: 72px;
  background-color: ${props => props.theme.colors.background};
  border-right: 1px solid ${props => props.theme.colors.border};
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.sm};
  overflow-y: auto;
`

const NavItem = styled.button<{ active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-bottom: ${props => props.theme.spacing.sm};
  border-radius: ${props => props.theme.borderRadius.md};
  border: none;
  background-color: ${props => props.active ? props.theme.colors.primaryLight : 'transparent'};
  color: ${props => props.active ? props.theme.colors.primary : props.theme.colors.textSecondary};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${props => props.theme.colors.backgroundSecondary};
    color: ${props => props.theme.colors.text};
  }

  svg {
    width: 24px;
    height: 24px;
  }
`


const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <SidebarContainer>
      <NavItem
        active={location.pathname === '/'}
        onClick={() => navigate('/')}
        title="Calendar"
      >
        <Home size={24} />
      </NavItem>

      <NavItem
        active={location.pathname === '/settings'}
        onClick={() => navigate('/settings')}
        title="Settings"
      >
        <Settings size={24} />
      </NavItem>
    </SidebarContainer>
  )
}

export default Sidebar
