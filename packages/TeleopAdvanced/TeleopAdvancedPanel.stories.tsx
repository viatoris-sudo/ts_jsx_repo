import { TeleopAdvancedPanelView } from './TeleopAdvancedPanel.view.tsx';
import type { Meta, StoryObj } from '@storybook/react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from "@mui/material";

const darkTheme = createTheme({ palette: { mode: 'dark' } });


const meta: Meta<typeof TeleopAdvancedPanelView> = {
  title: 'Debug/TeleopViewOnly',
  component: TeleopAdvancedPanelView, // Обязательно должно быть здесь!
};

export default meta;

type Story = StoryObj<typeof TeleopAdvancedPanelView>;

console.log(TeleopAdvancedPanelView);

export const StaticLayout: Story = {
    decorators: [
        (Story) => (
            <ThemeProvider theme={darkTheme}>
                <CssBaseline />
                <Story />
            </ThemeProvider>
        ),
    ],
};
