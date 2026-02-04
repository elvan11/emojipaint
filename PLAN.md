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

## Phase 1: Project setup
- [ ] Initialize a Svelte project (SvelteKit + static adapter, or Svelte + Vite static build).
- [ ] Configure static output and verify `npm run build` produces deployable static files.
- [ ] Add basic app layout with sections for upload, controls, preview, and export.

## Phase 2: Core image pipeline
- [ ] Implement image upload from local file input (drag-and-drop optional).
- [ ] Decode image into an offscreen canvas.
- [ ] Implement block sampling so each output emoji represents one pixel block from the original image.
- [ ] Convert each block to an average RGB color.
- [ ] Map average block color to nearest palette color and corresponding emoji.

## Phase 3: Resolution and aspect ratio controls
- [ ] Add one numeric input for target dominant/max output dimension (emoji count).
- [ ] Auto-derive output width/height from source aspect ratio and dominant dimension.
- [ ] Set default dominant output dimension to 50 emojis max.
- [ ] Add input validation (min/max bounds, integer-only, empty-state handling).

## Phase 4: Rendering and output UX
- [ ] Render emoji grid preview in a monospace-like, grid-stable display area.
- [ ] Add copy-to-clipboard output for plain emoji text.
- [ ] Keep output as one text block with newline-separated rows (no extra export formats required initially).
- [ ] Add loading/error states for invalid files or processing failures.

## Phase 5: Quality and performance
- [ ] Test with square, portrait, and landscape images.
- [ ] Verify aspect ratio behavior for manual width/height edits.
- [ ] Optimize processing for larger images (downscale before sampling where needed).
- [ ] Add small automated tests for color mapping and resolution/aspect calculations.

## Phase 6: Docs and delivery
- [ ] Write README usage instructions and constraints.
- [ ] Document default resolution behavior with examples.
- [ ] Add deployment notes for static hosting (GitHub Pages / Netlify / Vercel static export).
- [ ] Final smoke test of static build in a clean environment.
