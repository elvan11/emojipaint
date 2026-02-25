<script>
  import { onDestroy } from 'svelte'
  import {
    DEFAULT_DOMINANT_DIMENSION,
    MAX_DOMINANT_DIMENSION,
    MIN_DOMINANT_DIMENSION,
    clampDominantDimension,
    deriveOutputSize,
    gridToText,
    imageDataToEmojiGrid,
  } from './lib/emojiArt.js'

  const SAMPLE_MULTIPLIER = 6
  const MIN_FONT_SIZE = 10
  const MAX_FONT_SIZE = 48
  const DEFAULT_FONT_SIZE = 18

  let sourceBitmap = null
  let sourceWidth = 0
  let sourceHeight = 0
  let sourceFileName = ''
  let dominantDimension = DEFAULT_DOMINANT_DIMENSION
  let outputWidth = 0
  let outputHeight = 0
  let emojiText = ''
  let isProcessing = false
  let errorMessage = ''
  let statusMessage = 'Upload an image to start.'
  let copyLabel = 'Copy output'
  let currentJobId = 0
  let copyTimer
  let resultFontSize = DEFAULT_FONT_SIZE
  let isDragActive = false

  onDestroy(() => {
    sourceBitmap?.close?.()
    clearTimeout(copyTimer)
  })

  async function handleFileChange(event) {
    const file = event.currentTarget.files?.[0]
    if (!file) {
      return
    }

    await loadImage(file)
  }

  async function loadImage(file) {
    errorMessage = ''
    statusMessage = 'Loading image...'
    isProcessing = true

    try {
      const bitmap = await createImageBitmap(file)
      sourceBitmap?.close?.()
      sourceBitmap = bitmap
      sourceWidth = bitmap.width
      sourceHeight = bitmap.height
      sourceFileName = file.name
      dominantDimension = DEFAULT_DOMINANT_DIMENSION
      copyLabel = 'Copy output'
      await regenerateEmojiArt()
    } catch {
      errorMessage = 'Could not load that image. Please try another file.'
      statusMessage = 'Upload an image to start.'
      sourceBitmap = null
      emojiText = ''
    } finally {
      isProcessing = false
    }
  }

  function getImageFileFromDataTransfer(dataTransfer) {
    if (!dataTransfer) {
      return null
    }

    for (const item of dataTransfer.items ?? []) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const imageFile = item.getAsFile()
        if (imageFile) {
          return imageFile
        }
      }
    }

    for (const file of dataTransfer.files ?? []) {
      if (file.type.startsWith('image/')) {
        return file
      }
    }

    return null
  }

  async function loadImageFromTransfer(dataTransfer, emptyMessage) {
    const imageFile = getImageFileFromDataTransfer(dataTransfer)
    if (!imageFile) {
      errorMessage = emptyMessage
      return
    }

    await loadImage(imageFile)
  }

  function onDragEnter(event) {
    event.preventDefault()
    isDragActive = true
  }

  function onDragOver(event) {
    event.preventDefault()
    isDragActive = true
  }

  function onDragLeave(event) {
    event.preventDefault()
    isDragActive = false
  }

  async function onDrop(event) {
    event.preventDefault()
    isDragActive = false
    await loadImageFromTransfer(event.dataTransfer, 'Drop an image file to upload.')
  }

  async function onUploadAreaPaste(event) {
    await loadImageFromTransfer(event.clipboardData, 'Clipboard does not contain an image.')
  }

  function onDimensionInput(event) {
    const parsed = Number.parseInt(event.currentTarget.value, 10)
    dominantDimension = clampDominantDimension(parsed)

    if (sourceBitmap) {
      regenerateEmojiArt()
    }
  }

  function onDimensionBlur() {
    dominantDimension = clampDominantDimension(dominantDimension)
  }

  function clampFontSize(value) {
    if (!Number.isFinite(value)) {
      return DEFAULT_FONT_SIZE
    }

    const rounded = Math.round(value)
    return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, rounded))
  }

  function onFontSizeInput(event) {
    const parsed = Number.parseInt(event.currentTarget.value, 10)
    resultFontSize = clampFontSize(parsed)
  }

  function onFontSizeBlur() {
    resultFontSize = clampFontSize(resultFontSize)
  }

  function buildWorkingImageData(bitmap, targetWidth, targetHeight) {
    const maxWorkingWidth = Math.max(targetWidth * SAMPLE_MULTIPLIER, targetWidth)
    const maxWorkingHeight = Math.max(targetHeight * SAMPLE_MULTIPLIER, targetHeight)
    const scale = Math.min(1, maxWorkingWidth / bitmap.width, maxWorkingHeight / bitmap.height)
    const workingWidth = Math.max(1, Math.round(bitmap.width * scale))
    const workingHeight = Math.max(1, Math.round(bitmap.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = workingWidth
    canvas.height = workingHeight

    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) {
      throw new Error('Canvas 2D context is unavailable.')
    }

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, workingWidth, workingHeight)
    context.drawImage(bitmap, 0, 0, workingWidth, workingHeight)

    return context.getImageData(0, 0, workingWidth, workingHeight)
  }

  async function regenerateEmojiArt() {
    if (!sourceBitmap) {
      return
    }

    const jobId = ++currentJobId
    isProcessing = true
    errorMessage = ''
    statusMessage = 'Rendering emoji art...'

    try {
      const normalizedDimension = clampDominantDimension(dominantDimension)
      if (normalizedDimension !== dominantDimension) {
        dominantDimension = normalizedDimension
      }

      const nextOutputSize = deriveOutputSize(sourceWidth, sourceHeight, normalizedDimension)
      const workingImageData = buildWorkingImageData(
        sourceBitmap,
        nextOutputSize.width,
        nextOutputSize.height,
      )
      const emojiGrid = imageDataToEmojiGrid(
        workingImageData,
        nextOutputSize.width,
        nextOutputSize.height,
      )

      if (jobId !== currentJobId) {
        return
      }

      outputWidth = nextOutputSize.width
      outputHeight = nextOutputSize.height
      emojiText = gridToText(emojiGrid)
      statusMessage = `Ready: ${outputWidth} x ${outputHeight} emojis`
      copyLabel = 'Copy output'
    } catch {
      if (jobId !== currentJobId) {
        return
      }

      errorMessage = 'Rendering failed. Try a smaller resolution or a different image.'
      statusMessage = 'Upload an image to start.'
      emojiText = ''
      outputWidth = 0
      outputHeight = 0
    } finally {
      if (jobId === currentJobId) {
        isProcessing = false
      }
    }
  }

  async function copyOutput() {
    if (!emojiText) {
      return
    }

    try {
      await navigator.clipboard.writeText(emojiText)
      copyLabel = 'Copied!'
      clearTimeout(copyTimer)
      copyTimer = setTimeout(() => {
        copyLabel = 'Copy output'
      }, 1500)
    } catch {
      errorMessage = 'Clipboard access failed. Copy manually from the text block.'
    }
  }
</script>

<main class="min-h-screen bg-[radial-gradient(circle_at_20%_0%,#ffedd5_0%,#fff7ed_40%,#f8fafc_100%)] px-4 py-8 text-slate-900">
  <div class="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[340px_1fr]">
    <section class="rounded-3xl border border-orange-200/70 bg-white/80 p-6 shadow-lg backdrop-blur-sm">
      <p class="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">EmojiPaint</p>
      <h1 class="mt-3 font-['Trebuchet_MS','Segoe_UI',sans-serif] text-3xl font-bold leading-tight text-slate-900">
        Image to Emoji Art
      </h1>
      <p class="mt-3 text-sm text-slate-600">
        Palette: 🟥 🟧 🟨 🟩 🟦 🟪 🟫 ⬜ ⬛
      </p>

      <div
        class={`mt-6 space-y-4 rounded-2xl border border-dashed p-4 transition ${
          isDragActive
            ? 'border-orange-400 bg-orange-50/70'
            : 'border-slate-300 bg-slate-50/60'
        }`}
        role="button"
        tabindex="0"
        on:dragenter={onDragEnter}
        on:dragover={onDragOver}
        on:dragleave={onDragLeave}
        on:drop={onDrop}
        on:paste={onUploadAreaPaste}
      >
        <label class="block text-sm font-medium text-slate-700" for="image-upload">
          Upload image
        </label>
        <input
          id="image-upload"
          class="block w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-orange-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-orange-700 hover:file:bg-orange-200"
          type="file"
          accept="image/*"
          on:change={handleFileChange}
        />
        <p class="text-xs text-slate-500">
          Drop an image here, or focus this area and paste from clipboard.
        </p>
      </div>

      <div class="mt-5 space-y-2">
        <label class="block text-sm font-medium text-slate-700" for="dominant-size">
          Max output dimension
        </label>
        <input
          id="dominant-size"
          class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          type="number"
          min={MIN_DOMINANT_DIMENSION}
          max={MAX_DOMINANT_DIMENSION}
          step="1"
          bind:value={dominantDimension}
          disabled={!sourceBitmap}
          on:input={onDimensionInput}
          on:blur={onDimensionBlur}
        />
        <p class="text-xs text-slate-500">
          The larger side is fixed to this value (default 50); the other side is auto-calculated.
        </p>
      </div>

      <div class="mt-6 rounded-2xl bg-orange-50/80 p-4 text-sm">
        <p class="font-semibold text-orange-900">Image info</p>
        <p class="mt-1 text-slate-700">{sourceFileName || 'No file selected'}</p>
        <p class="text-slate-700">Source: {sourceWidth || '-'} x {sourceHeight || '-'}</p>
        <p class="text-slate-700">Output: {outputWidth || '-'} x {outputHeight || '-'} emojis</p>
      </div>

      <p class="mt-5 text-sm text-slate-600">{statusMessage}</p>
      {#if errorMessage}
        <p class="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
      {/if}
    </section>

    <section class="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-semibold text-slate-900">Result</h2>
        <div class="flex items-center gap-3">
          <label class="text-sm font-medium text-slate-700" for="result-font-size">Font size</label>
          <input
            id="result-font-size"
            class="w-20 rounded-xl border border-slate-300 bg-white px-2 py-1 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-200"
            type="number"
            min={MIN_FONT_SIZE}
            max={MAX_FONT_SIZE}
            step="1"
            bind:value={resultFontSize}
            on:input={onFontSizeInput}
            on:blur={onFontSizeBlur}
          />
          <button
            class="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            on:click={copyOutput}
            disabled={!emojiText}
          >
            {copyLabel}
          </button>
        </div>
      </div>

      <div class="mt-4">
        {#if isProcessing}
          <p class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Rendering...
          </p>
        {:else if emojiText}
          <pre
            class="max-h-[70vh] overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 font-['Segoe_UI_Emoji','Apple_Color_Emoji','Noto_Color_Emoji',sans-serif] whitespace-pre"
            style={`font-size: ${resultFontSize}px; line-height: ${Math.max(12, Math.round(resultFontSize * 1.05))}px;`}
          >{emojiText}</pre>
        {:else}
          <p class="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            Upload an image to generate emoji art.
          </p>
        {/if}
      </div>
    </section>
  </div>
</main>
