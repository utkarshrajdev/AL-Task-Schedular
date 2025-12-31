import { createGlobalStyle } from 'styled-components'

const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body, #root {
    height: 100%;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
    line-height: 1.6;
  }

  button {
    font-family: inherit;
    border: none;
    background: none;
    cursor: pointer;
    outline: none;
  }

  input, textarea, select {
    font-family: inherit;
    outline: none;
  }

  a {
    color: ${props => props.theme.colors.primary};
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }

  /* Custom scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.backgroundSecondary};
  }

  ::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.border};
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: ${props => props.theme.colors.textTertiary};
  }

  /* Selection */
  ::selection {
    background: ${props => props.theme.colors.primaryLight};
    color: ${props => props.theme.colors.primary};
  }

  /* Focus styles */
  *:focus {
    outline: 2px solid ${props => props.theme.colors.primary};
    outline-offset: 2px;
  }

  /* Drag and drop styles */
  .dragging {
    opacity: 0.5;
    transform: rotate(2deg);
  }

  .drag-over {
    background-color: ${props => props.theme.colors.primaryLight} !important;
    border-color: ${props => props.theme.colors.primary} !important;
  }

  /* Block editor styles */
  .block-editor {
    .block {
      position: relative;
      padding: ${props => props.theme.spacing.sm};
      margin: ${props => props.theme.spacing.xs} 0;
      border-radius: ${props => props.theme.borderRadius.md};
      transition: all 0.2s ease;

      &:hover {
        background-color: ${props => props.theme.colors.backgroundSecondary};
      }

      &.selected {
        background-color: ${props => props.theme.colors.primaryLight};
        border-left: 3px solid ${props => props.theme.colors.primary};
      }
    }

    .block-content {
      min-height: 24px;
      outline: none;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    .block-placeholder::before {
      content: attr(data-placeholder);
      color: ${props => props.theme.colors.textTertiary};
      font-style: italic;
      pointer-events: none;
    }
  }

  /* Timetable styles */
  .timetable {
    .time-slot {
      border: 1px solid ${props => props.theme.colors.border};
      border-radius: ${props => props.theme.borderRadius.sm};
      transition: all 0.2s ease;
      min-height: 60px;

      &.occupied {
        background-color: ${props => props.theme.colors.primaryLight};
        border-color: ${props => props.theme.colors.primary};
      }

      &.completed {
        background-color: ${props => props.theme.colors.success}20;
        border-color: ${props => props.theme.colors.success};
      }

      &.current {
        background-color: ${props => props.theme.colors.warning}20;
        border-color: ${props => props.theme.colors.warning};
        box-shadow: 0 0 0 2px ${props => props.theme.colors.warning};
      }
    }
  }

  /* Utility classes */
  .text-center { text-align: center; }
  .text-left { text-align: left; }
  .text-right { text-align: right; }

  .flex { display: flex; }
  .flex-column { flex-direction: column; }
  .flex-center { justify-content: center; align-items: center; }
  .flex-between { justify-content: space-between; }
  .flex-start { justify-content: flex-start; }
  .flex-end { justify-content: flex-end; }

  .w-full { width: 100%; }
  .h-full { height: 100%; }

  .m-0 { margin: 0; }
  .mt-sm { margin-top: ${props => props.theme.spacing.sm}; }
  .mb-sm { margin-bottom: ${props => props.theme.spacing.sm}; }
  .mt-md { margin-top: ${props => props.theme.spacing.md}; }
  .mb-md { margin-bottom: ${props => props.theme.spacing.md}; }

  .p-sm { padding: ${props => props.theme.spacing.sm}; }
  .p-md { padding: ${props => props.theme.spacing.md}; }
  .p-lg { padding: ${props => props.theme.spacing.lg}; }
`

export default GlobalStyles
