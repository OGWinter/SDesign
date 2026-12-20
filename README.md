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

## Prototype switch

The site holds three versions, with a small "Prototype 1 / 2 / 3" switch in the bottom-left corner:

- **Prototype 2** (default, `/` or `/?p=2`): the redesign, code in `src/`.
- **Prototype 1** (`/?p=1`): the first React build, code in `src/p1/`.
- **Prototype 3** (`/?p=3`): the GSAP + ScrollTrigger + Lenis + Blender build, code in `src/p3/`.

The switch lives in `src/switch.js` and `src/main.jsx` decides which version to load (only that version's code and styles are downloaded). To make another version the default, build with `VITE_DEFAULT_PROTO=3` (or change the fallback in `src/main.jsx`). To remove the switch later, delete the `mountSwitch(proto)` line in `src/main.jsx`.

## Prototype 3: Blender pipeline

Everything 3D in prototype 3 comes from the scripts in `blender/`, run with Blender's Python (Blender 4.2+ or `pip install bpy`):

- `textures.html` + `textures.cjs`: the print artwork (dieline, labels) rendered to `blender/tex/*.png` with headless Chrome.
- `hero.py`: builds the box as hinged panels from the flat dieline and renders the fold. `render_all.sh` renders 80 landscape and 80 portrait frames; `python hero.py --glb box.glb` exports the model, and `python glb2json.py box.glb ../public/p3/shakti-box.json` turns it into the self-contained glTF file the live 3D viewer loads.
- `products.py`: product photography for the four sample projects (Cycles stills).
- `export_web.py`: converts the renders in `blender/out/` to WebP in `public/p3/`.

To use your real projects, put your own photos in `public/p3/work/<id>-0.webp` and `<id>-1.webp` (16:11), and edit the text in `src/data.js`.
