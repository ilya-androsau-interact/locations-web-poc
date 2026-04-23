import type {Config} from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: '#2E7DD1',
        'accent-dark': '#1E5A9E',
      },
    },
  },
  plugins: [],
};

export default config;
