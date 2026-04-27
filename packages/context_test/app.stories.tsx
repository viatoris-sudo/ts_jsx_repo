import type { Meta, StoryObj } from '@storybook/react';
import LichtblickSuite from './app';



const meta: Meta<typeof LichtblickSuite> = {
  title: 'Components/LichtblickSuite',
  component: LichtblickSuite,
  // Говорим Сторибуку: "onValue — это событие, логируй его под именем 'moved'"
  argTypes: {
    onValue: { action: 'moved' },
  },
};

export default meta;
type Story = StoryObj<typeof LichtblickSuite>;

export const Default: Story = {
    args: {},
};
