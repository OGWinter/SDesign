# Shakti Studio portfolio

React + Vite site using Three.js (@react-three/fiber, drei), Framer Motion (`motion`), Lenis smooth scroll and React Bits components (BlurText, RotatingText, ScrollVelocity, SpotlightCard, Magnet, ClickSpark).

## Re-render the project images
The images in `public/img/work/` are 3D renders of the scenes in `src/three/scenes.jsx`.
Run `npm run dev`, then `node scripts/bake.cjs` (needs `puppeteer-core` and Chrome) to re-render them after changing a scene.

## Edit content
All text, projects, services and links live in `src/data.js`.
To use real project photos, replace the files in `public/img/work/` (`<id>-0.webp` is the main image, `<id>-1.webp` the detail), keeping the same names.

## Run locally
npm install
npm run dev

## Deploy to Vercel
Push this folder to a GitHub repo and import it in Vercel (framework: Vite). Or run `npm run build` and upload the `dist` folder.
