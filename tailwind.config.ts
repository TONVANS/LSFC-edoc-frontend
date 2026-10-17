// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {  
  content: [  
    './src/**/*.{js,ts,jsx,tsx,mdx}',  
  ],  
  theme: {  
    extend: {  
      colors: {  
        // Legacy override: bare `slate` = main text. Removed by the theme codemod (Task 2).
        slate: "#1C1C1E",  
      },  
      backgroundImage: {  
        'app-gradient': 'linear-gradient(135deg, #FAF8F2 0%, #F1EAE0 50%, #E2D3B8 100%)',  
        'table-header': 'linear-gradient(90deg, #185C4D 0%, #30836B 100%)',  
      },  
      fontFamily: {
        sans: ['var(--font-plus-jakarta-sans)', 'var(--font-noto-sans-lao)', 'Phetsarath OT', 'sans-serif'],
        lao: ['var(--font-noto-sans-lao)', 'Phetsarath OT', 'sans-serif'],
      },
      boxShadow: {  
        'soft': '0 4px 20px rgba(0, 0, 0, 0.04)',  
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)', // Specific shadow for glass components
      },  
      borderRadius: {  
        'xl': '12px',  
        '2xl': '16px',  
      }  
    },  
  },  
  plugins: [],  
}  
export default config
