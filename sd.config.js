import StyleDictionary from 'style-dictionary';

// Lowercase, and turn anything that isn't a letter or number into a hyphen
const toCssName = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Fix 1: drop the collection name from the front of every token name
StyleDictionary.registerTransform({
  name: 'name/wiii',
  type: 'name',
  transform: (token, platform) => toCssName([platform.prefix, ...token.path.slice(1)].join(' ')),
});

// Fix 2: Figma numbers are pixels, so convert them to rem (16px = 1rem)
StyleDictionary.registerTransform({
  name: 'size/px-to-rem',
  type: 'value',
  filter: (token) => token.$type === 'dimension' && typeof token.$value === 'number',
  transform: (token) => (token.$value === 0 ? '0' : `${token.$value / 16}rem`),
});

// Fix 3: turn weight names into the numbers CSS understands
const weights = { Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
StyleDictionary.registerTransform({
  name: 'font/weight-number',
  type: 'value',
  filter: (token) => token.path.some((part) => part.includes('Weight')),
  transform: (token) => weights[token.$value],
});

export default {
  source: ['tokens/**/*.tokens.json'],
  platforms: {
    css: {
      transforms: ['name/wiii', 'size/px-to-rem', 'font/weight-number', 'color/css'],
      prefix: 'wiii',
      buildPath: 'src/styles/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          options: { outputReferences: true },
        },
      ],
    },
  },
};