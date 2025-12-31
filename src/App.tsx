import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from 'styled-components'
import GlobalStyles from './styles/GlobalStyles'
import { theme } from './styles/theme'
import Sidebar from './components/Sidebar'
import MainContent from './components/MainContent'
import ErrorBoundary from './components/ErrorBoundary'
import WelcomePage from './pages/WelcomePage'
import ScheduleEditor from './pages/ScheduleEditor'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <GlobalStyles />
        <Router>
          <div style={{ display: 'flex', height: '100vh' }}>
            <Sidebar />
            <MainContent>
              <Routes>
                <Route path="/" element={<WelcomePage />} />
                <Route path="/schedule/:id" element={<ScheduleEditor />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </MainContent>
          </div>
        </Router>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
