import type { Meta, StoryObj } from '@storybook/react';
import { Joystick } from './components/Joystick'; // Проверь путь к файлу джойстика



const meta: Meta<typeof Joystick> = {
  title: 'Components/Joystick',
  component: Joystick,
  // Говорим Сторибуку: "onValue — это событие, логируй его под именем 'moved'"
  argTypes: {
    onValue: { action: 'moved' },
  },
};

export default meta;
type Story = StoryObj<typeof Joystick>;

export const Default: Story = {
  args: {
    label: 'Test Joystick',
    size: 130,
  },
};

export const BigJoy: Story = {
  args: {
    label: 'Test BigJoy',
    size: 600,
  },
};