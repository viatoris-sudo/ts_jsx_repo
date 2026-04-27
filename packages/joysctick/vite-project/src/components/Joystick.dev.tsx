import { useState } from "react";
import { Joystick } from "./Joystick";
import { ThemeProvider, createTheme } from '@mui/material/styles';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
  },
});

const lightTheme = createTheme({
  palette: {
    mode: 'light',
  },
});

export default function DevPage() {
  const var_size = 130;
  const [mode, setMode] = useState<'light' | 'dark'>('light');


  return (
  
  
  <div style={{ padding: 40 }}>
    <ThemeProvider theme={mode === 'light' ? lightTheme : darkTheme}>
      
      <Joystick
        label="Test joystick"
        onValue={(v) => console.log(v)}
        size = {var_size}
      />

      <button onClick={() => setMode(mode === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
      
    </ThemeProvider>
    </div>
  );
}
