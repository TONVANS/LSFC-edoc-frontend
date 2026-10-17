// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {  
  content: [  
    './src/**/*.{js,ts,jsx,tsx,mdx}',  
  ],  
  theme: {  
    extend: {  
      // Colors and background images live in the @theme block of src/app/globals.css
      fontFamily: {
        sans: ['var(--font-plus-jakarta-sans)', 'var(--font-noto-sans-lao)', 'Phetsarath OT', 'sans-serif'],
        lao: ['var(--font-noto-sans-lao)', 'Phetsarath OT', 'sans-serif'],
      },
      boxShadow: {  
        'soft': '0 4px 20px rgba(200, 16, 46, 0.04)', // Design.md RULE_ELEVATION, primary-tinted
        'glass': '0 8px 32px 0 rgba(200, 16, 46, 0.06)', // Specific shadow for glass components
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
