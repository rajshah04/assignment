import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Keep the extracted values in one place. Tailwind only needs the variable names.
const css = readFileSync(resolve('src/theme/tokens.css'), 'utf8')
const names = Array.from(css.matchAll(/^  --([\w-]+):/gm), match => match[1])

function tokens(group, prefix = group + '-') {
  return Object.fromEntries(names
    .filter(name => name.startsWith(group + '-'))
    .map(name => [prefix + name.slice(group.length + 1), `var(--${name})`]))
}

const fontSize = Object.fromEntries(
  Object.entries(tokens('size', '')).map(([id, size]) => [
    'type-' + id,
    [size, {
      lineHeight: `var(--leading-${id})`,
      letterSpacing: `var(--tracking-${id})`,
      fontWeight: `var(--weight-${id})`,
    }],
  ]),
)

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ...tokens('paint'), ...tokens('color', '') },
      fontFamily: tokens('family', ''),
      fontSize,
      fontWeight: tokens('weight'),
      lineHeight: tokens('leading'),
      letterSpacing: tokens('tracking'),
      spacing: tokens('space'),
      borderRadius: tokens('radius'),
      borderWidth: tokens('stroke'),
      boxShadow: tokens('shadow', 'figma-'),
      backdropBlur: tokens('blur', 'figma-'),
      backgroundImage: tokens('gradient'),
      width: tokens('width', 'control-'),
      height: tokens('height', 'control-'),
    },
  },
}
