import {nextui} from '@nextui-org/theme'

/** @type {import('tailwindcss').Config} */
export default module = {
  content: [
    './layouts/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: [
  				'var(--font-sans)'
  			],
  			mono: [
  				'var(--font-mono)'
  			],
  			baloo: [
  				'var(--font-baloo)'
  			]
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			customGray: '#43464B',
  			seva: { DEFAULT: '#37B50C', ink: '#07230A', marigold: '#FFB81C' },
  		}
  	}
  },
  darkMode: ["class", 'class'],
  plugins: [nextui(), require("tailwindcss-animate")],
}
