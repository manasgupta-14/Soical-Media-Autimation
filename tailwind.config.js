// Colors come from RGB tokens in src/index.css, so opacity utilities (bg-primary/10) work.
const c = (n) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { colors: Object.fromEntries(
    ['primary', 'primary-dark', 'violet', 'accent', 'bg', 'surface', 'ink', 'muted', 'line', 'success', 'danger'].map((n) => [n, c(n)])) } },
};
