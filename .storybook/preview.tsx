import type { Preview } from '@storybook/react-vite'
import '../src/styles/fonts.css'
import '../src/styles/tokens.css'
import './preview.css'

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color mode',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    neutral: {
      description: 'Neutrals theme',
      toolbar: {
        title: 'Neutrals',
        icon: 'paintbrush',
        items: [
          { value: 'neutral', title: 'Neutral' },
          { value: 'slate', title: 'Slate' },
          { value: 'gray', title: 'Gray' },
          { value: 'zinc', title: 'Zinc' },
          { value: 'stone', title: 'Stone' },
        ],
        dynamicTitle: true,
      },
    },
    brand: {
      description: 'Brand theme',
      toolbar: {
        title: 'Brand',
        icon: 'heart',
        items: [
          { value: 'neutral', title: 'Neutral' },
          { value: 'blue', title: 'Blue' },
        ],
        dynamicTitle: true,
      },
    },
    typescale: {
      description: 'Typescale',
      toolbar: {
        title: 'Typescale',
        icon: 'paragraph',
        items: [
          { value: 'base', title: 'Base' },
          { value: 'light', title: 'Light' },
          { value: 'strong', title: 'Strong' },
        ],
        dynamicTitle: true,
      },
    },
    shape: {
      description: 'Shape',
      toolbar: {
        title: 'Shape',
        icon: 'circlehollow',
        items: [
          { value: 'square', title: 'Square' },
          { value: 'round', title: 'Round' },
          { value: 'circular', title: 'Circular' },
        ],
        dynamicTitle: true,
      },
    },
    roundness: {
      description: 'Roundness (only applies when Shape is Round)',
      toolbar: {
        title: 'Roundness',
        icon: 'component',
        items: [
          { value: 'small', title: 'Small' },
          { value: 'medium', title: 'Medium' },
          { value: 'large', title: 'Large' },
          { value: 'xlarge', title: 'XLarge' },
        ],
        dynamicTitle: true,
      },
    },
    background: {
      description: 'Page background, with its matching Surface mode',
      toolbar: {
        title: 'Background',
        icon: 'photo',
        items: [
          { value: 'primary', title: 'Primary bg' },
          { value: 'secondary', title: 'Secondary bg' },
          { value: 'tertiary', title: 'Tertiary bg' },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: {
    theme: 'light',
    neutral: 'neutral',
    brand: 'neutral',
    typescale: 'base',
    shape: 'square',
    roundness: 'small',
    background: 'primary',
  },

  decorators: [
    (Story, context) => {
      const html = document.documentElement
      html.dataset.theme = context.globals.theme
      html.dataset.neutral = context.globals.neutral
      html.dataset.brand = context.globals.brand
      html.dataset.typescale = context.globals.typescale
      html.dataset.shape = context.globals.shape
      html.dataset.roundness = context.globals.roundness
      // The page background and its Surface mode always change together (see preview.css)
      html.dataset.background = context.globals.background
      html.dataset.surface = `on-${context.globals.background}-bg`
      return <Story />
    },
  ],

  parameters: {
    options: {
      // Sidebar order: the welcome page, then foundations, then components (A to Z)
      storySort: {
        order: ['Introduction', 'Foundations', 'Components'],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview