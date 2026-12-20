# Shakti Studio portfolio

React + Vite site using Three.js (@react-three/fiber, drei), Framer Motion (`motion`), Lenis smooth scroll and React Bits components (BlurText, RotatingText, ScrollVelocity, SpotlightCard, Magnet, ClickSpark).

## Edit content
All text, projects, services and links live in `src/data.js`.
Project cover art is in `src/components/Cover.jsx`. To use real images, put them in `public/img/` and replace `<Cover type=... />` with `<img src="./img/your-file.webp" />`.

## Run locally
npm install
npm run dev

## Deploy to Vercel
Push this folder to a GitHub repo and import it in Vercel (framework: Vite). Or run `npm run build` and upload the `dist` folder.
