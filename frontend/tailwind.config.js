/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#007AFF',
          hover: '#0066D6',
          active: '#0051A8'
        },
        page: '#F5F5F7',
        card: '#FFFFFF',
        muted: '#F5F5F7',
        line: {
          DEFAULT: '#E5E5EA',
          strong: '#D1D1D6'
        },
        ink: {
          primary: '#1D1D1F',
          secondary: '#6E6E73',
          tertiary: '#AEAEB2'
        },
        success: '#34C759',
        warning: '#FF9500',
        error: '#FF3B30',
        question: '#3B82F6',
        solution: '#10B981',
        tag: {
          blue: '#007AFF',
          green: '#34C759',
          orange: '#FF9500',
          purple: '#AF52DE',
          pink: '#FF2D55',
          cyan: '#5AC8FA',
          amber: '#FFCC00',
          indigo: '#5856D6'
        }
      },
      borderRadius: {
        tag: '6px',
        btn: '8px',
        card: '12px'
      },
      fontSize: {
        h1: ['28px', { lineHeight: '1.3', fontWeight: '600' }],
        h2: ['20px', { lineHeight: '1.3', fontWeight: '600' }],
        h3: ['16px', { lineHeight: '1.4', fontWeight: '500' }],
        body: ['14px', { lineHeight: '1.6' }],
        caption: ['12px', { lineHeight: '1.5' }]
      },
      fontFamily: {
        sans: [
          'PingFang SC',
          'DingTalk JinBuTi',
          'SF Pro SC',
          '-apple-system',
          'sans-serif'
        ]
      }
    }
  },
  plugins: []
}
