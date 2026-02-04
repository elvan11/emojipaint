# EmojiPaint Svelte App Plan

## Goal
Build a static Svelte app that converts a user-uploaded image into emoji art using this palette:
🟥 🟧 🟨 🟩 🟦 🟪 🟫 ⬜ ⬛

## Confirmed decisions
- [x] Default output size rule: the larger output dimension (width or height) defaults to 50 emojis max.
- [x] Output aspect ratio must be derived from the original source image.
- [x] User adjusts only one resolution value (dominant/max dimension); the other dimension is auto-derived.
- [x] Transparency handling: no transparent emoji target for now, so transparent pixels are treated as white (`⬜`).
- [x] Color mapping method: nearest RGB distance to the 9-color emoji palette.
- [x] Output format: a single text block with newline-separated emoji rows (copy-ready).
- [x] Styling framework: Tailwind CSS.

## Phase 1: Project setup
- [x] Initialize a Svelte project (SvelteKit + static adapter, or Svelte + Vite static build).
- [x] Install and configure Tailwind CSS for the Svelte project.
- [x] Define base Tailwind styles for layout, spacing, typography, and responsive behavior.
- [x] Configure static output and verify `npm run build` produces deployable static files.
- [x] Add basic app layout with sections for upload, controls, preview, and export.

## Phase 2: Core image pipeline
- [x] Implement image upload from local file input (drag-and-drop optional).
- [x] Decode image into an offscreen canvas.
- [x] Implement block sampling so each output emoji represents one pixel block from the original image.
- [x] Convert each block to an average RGB color.
- [x] Map average block color to nearest palette color and corresponding emoji.

## Phase 3: Resolution and aspect ratio controls
- [x] Add one numeric input for target dominant/max output dimension (emoji count).
- [x] Auto-derive output width/height from source aspect ratio and dominant dimension.
- [x] Set default dominant output dimension to 50 emojis max.
- [x] Add input validation (min/max bounds, integer-only, empty-state handling).

## Phase 4: Rendering and output UX
- [x] Render emoji grid preview in a monospace-like, grid-stable display area.
- [x] Add copy-to-clipboard output for plain emoji text.
- [x] Keep output as one text block with newline-separated rows (no extra export formats required initially).
- [x] Add loading/error states for invalid files or processing failures.

## Phase 5: Quality and performance
- [x] Test with square, portrait, and landscape images.
- [x] Verify aspect ratio behavior for manual width/height edits.
- [x] Optimize processing for larger images (downscale before sampling where needed).
- [x] Add small automated tests for color mapping and resolution/aspect calculations.

## Phase 6: Docs and delivery
- [x] Write README usage instructions and constraints.
- [x] Document default resolution behavior with examples.
- [x] Add deployment notes for static hosting (GitHub Pages / Netlify / Vercel static export).
- [x] Final smoke test of static build in a clean environment.
