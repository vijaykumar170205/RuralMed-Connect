/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--color-primary, #5B4B8A)",
          hover: "var(--color-primary-hover, #4A3C73)",
          light: "var(--color-primary-light, #7361A6)",
        },
        secondary: {
          DEFAULT: "var(--color-secondary, #9C8FC7)",
          hover: "var(--color-secondary-hover, #8979B6)",
        },
        tint: {
          DEFAULT: "var(--color-tint, #E9E4F5)",
          hover: "var(--color-tint-hover, #DDD6EE)",
        },
        background: "var(--color-background, #FAF8FE)",
        surface: "var(--color-surface, #FFFFFF)",
        cardBorder: "var(--color-card-border, #E9E4F5)",
        darkCanvas: "#14111E",
        darkSurface: "#1E1A2D",
        darkCard: "#241F38",
        darkBorder: "#322B4A",
        accent: {
          DEFAULT: "var(--color-accent, #A7D3A6)",
          hover: "var(--color-accent-hover, #95C794)",
          text: "var(--color-accent-text, #24203A)",
        },
        textColor: {
          DEFAULT: "var(--color-text, #24203A)",
          muted: "var(--color-text-muted, #6B657F)",
        },
        status: {
          instock: "var(--color-status-instock, #2E9E6B)",
          lowstock: "var(--color-status-lowstock, #F5A623)",
          outofstock: "var(--color-status-outofstock, #C9402F)",
          info: "var(--color-status-info, #1565C0)",
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(91, 75, 138, 0.08), 0 4px 20px -2px rgba(91, 75, 138, 0.04)",
        card: "0 4px 20px 0 rgba(91, 75, 138, 0.07)",
        dropdown: "0 10px 30px -4px rgba(36, 32, 58, 0.12)",
      }
    },
  },
  plugins: [],
}
