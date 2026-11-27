import type { Meta, StoryObj } from '@storybook/react-vite';

import { SemanticZoomDemo } from '../demos/semantic-zoom';

const meta = {
  title: 'Components/Semantic zoom',
  tags: ['!autodocs', 'activity-level:action', 'lifecycle:evaluation', 'mediation:individual'],
  parameters: {
    layout: 'fullscreen',
    // tldraw's style panel renders its opacity slider thumb without an
    // accessible name; the markup is tldraw's, so axe skips that element only.
    a11y: {
      context: { exclude: ['.tlui-slider__thumb'] },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => <SemanticZoomDemo height="100vh" />,
};
