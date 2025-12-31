export const theme = {
  colors: {
    // Primary colors
    primary: '#007AFF',
    primaryHover: '#0056CC',
    primaryLight: '#E3F2FF',

    // Background colors
    background: '#FFFFFF',
    backgroundSecondary: '#F8F9FA',
    backgroundTertiary: '#F1F3F4',

    // Text colors
    text: '#202124',
    textSecondary: '#5F6368',
    textTertiary: '#9AA0A6',

    // Border colors
    border: '#E8EAED',
    borderLight: '#F1F3F4',

    // Status colors
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    info: '#007AFF',

    // Task colors
    taskColors: {
      dsa: '#4285F4',
      jobs: '#34C759',
      drf: '#FF9500',
      default: '#9AA0A6',
    },

    // Dark mode (for future implementation)
    dark: {
      background: '#1F1F1F',
      backgroundSecondary: '#2D2D2D',
      text: '#E8EAED',
      textSecondary: '#9AA0A6',
      border: '#5F6368',
    },
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },

  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
  },

  fontSize: {
    xs: '12px',
    sm: '14px',
    md: '16px',
    lg: '18px',
    xl: '20px',
    xxl: '24px',
  },

  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },

  breakpoints: {
    mobile: '768px',
    tablet: '1024px',
    desktop: '1200px',
  },
}

export type Theme = typeof theme
