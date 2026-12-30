// Tailwind theme values from the Figma "Coventry - Design System (shadcn)" file, read through the
// Figma MCP on 2026-12-29. Used only by `THEME=figma node build.mjs`; the default build is untouched.
//
// The platform's components are written against Tailwind classes (gray-200, rounded-lg, bg-white...),
// so swapping the values behind those classes re-skins every component without editing one.

// shadcn "neutral", with Coventry's #231f20 as the darkest text colour (shadcn foreground).
// Platform gray is mapped step for step. Its own scale is not monotonic (400 is darker than 500),
// so a few muted texts change weight; that is part of what this experiment shows.
const neutral = {
  50: '#fafafa', 100: '#f5f5f5', 200: '#e5e5e5', 300: '#d4d4d4', 400: '#a3a3a3',
  500: '#737373', 600: '#525252', 700: '#404040', 800: '#262626', 900: '#231f20',
};

module.exports = {
  colors: {
    gray: neutral,
    // shadcn background and card are both #fafafa; surfaces separate by border.
    white: '#fafafa',
    // shadcn destructive (#dc2626), with the red ramp around it.
    danger: { DEFAULT: '#dc2626', 50: '#fef2f2', 500: '#dc2626', 700: '#b91c1c' },
  },
  // shadcn radius scale: radius-sm 6, radius-md 8, radius-lg 10 (the base "radius"), radius-xl 14.
  borderRadius: { sm: '6px', md: '8px', lg: '10px', xl: '14px' },
  fontFamily: { sans: ['Geist', 'GT America', 'Inter', 'system-ui', 'sans-serif'] },
};
