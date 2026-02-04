# EmojiPaint

Static Svelte + Tailwind app that converts an uploaded image into emoji art using:

`🟥 🟧 🟨 🟩 🟦 🟪 🟫 ⬜ ⬛`

## How it works

- Upload an image from your computer.
- Set one value: **Max output dimension** (default `50`).
- The app keeps the source image aspect ratio and auto-calculates the other dimension.
- Each emoji represents one sampled block of pixels from the image.
- Block colors are averaged and mapped to the nearest palette emoji by RGB distance.
- Transparent pixels are treated as white (`⬜`).

## Usage

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal, upload an image, then copy the generated emoji text block.

## Build static files

```bash
npm run build
```

Build output is generated in `dist/`.

## Tests

```bash
npm run test
```

Tests cover:
- output size/aspect-ratio calculations (square, landscape, portrait)
- color mapping for key palette colors
- emoji grid generation from raw image data

## Deployment notes (static hosting)

- **GitHub Pages:** Deploy `dist/` (via Actions or manual publish).
- **Netlify:** Build command `npm run build`, publish directory `dist`.
- **Vercel:** Framework preset `Vite` (or static), output directory `dist`.

## Constraints

- Input is a single local image file (`image/*`).
- Maximum output dimension is clamped to `200` to keep rendering responsive.
- Output is plain text with newline-separated rows.
