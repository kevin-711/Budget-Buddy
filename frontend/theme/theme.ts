'use client';
import { createTheme } from '@mui/material/styles';
import { Ubuntu } from 'next/font/google';

const ubuntu = Ubuntu({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
});

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#000000',
    },
    secondary: {
      main: '#FFFFFF',
    },
    background: {
      default: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: ubuntu.style.fontFamily,
    h2: {
      fontWeight: 500,
    },
    h5: {
      fontWeight: 500,
      letterSpacing: '-0.02em',
    },
    h6: {
      fontWeight: 400,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: false, 
      },
    },
  },
});

export default theme;