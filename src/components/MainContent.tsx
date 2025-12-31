import React from 'react'
import styled from 'styled-components'

const MainContainer = styled.main`
  flex: 1;
  background-color: ${props => props.theme.colors.background};
  overflow-y: auto;
  padding: ${props => props.theme.spacing.lg};
`

interface MainContentProps {
  children: React.ReactNode
}

const MainContent: React.FC<MainContentProps> = ({ children }) => {
  return (
    <MainContainer>
      {children}
    </MainContainer>
  )
}

export default MainContent
