export const EMOJI_PALETTE = [
  { emoji: '🟥', rgb: [220, 38, 38] },
  { emoji: '🟧', rgb: [249, 115, 22] },
  { emoji: '🟨', rgb: [250, 204, 21] },
  { emoji: '🟩', rgb: [34, 197, 94] },
  { emoji: '🟦', rgb: [59, 130, 246] },
  { emoji: '🟪', rgb: [168, 85, 247] },
  { emoji: '🟫', rgb: [120, 72, 48] },
  { emoji: '⬜', rgb: [245, 245, 245] },
  { emoji: '⬛', rgb: [17, 24, 39] },
]

export const DEFAULT_DOMINANT_DIMENSION = 50
export const MIN_DOMINANT_DIMENSION = 1
export const MAX_DOMINANT_DIMENSION = 200

export function clampDominantDimension(value) {
  if (!Number.isFinite(value)) {
    return DEFAULT_DOMINANT_DIMENSION
  }

  const rounded = Math.round(value)
  return Math.min(MAX_DOMINANT_DIMENSION, Math.max(MIN_DOMINANT_DIMENSION, rounded))
}

export function deriveOutputSize(sourceWidth, sourceHeight, dominantDimension) {
  if (sourceWidth <= 0 || sourceHeight <= 0) {
    throw new Error('Source dimensions must be greater than zero.')
  }

  const dominant = clampDominantDimension(dominantDimension)

  if (sourceWidth >= sourceHeight) {
    return {
      width: dominant,
      height: Math.max(1, Math.round((dominant * sourceHeight) / sourceWidth)),
    }
  }

  return {
    width: Math.max(1, Math.round((dominant * sourceWidth) / sourceHeight)),
    height: dominant,
  }
}

export function nearestPaletteEmoji(red, green, blue, palette = EMOJI_PALETTE) {
  let closest = palette[0]
  let shortestDistance = Number.POSITIVE_INFINITY

  for (const candidate of palette) {
    const deltaRed = red - candidate.rgb[0]
    const deltaGreen = green - candidate.rgb[1]
    const deltaBlue = blue - candidate.rgb[2]
    const distance = deltaRed * deltaRed + deltaGreen * deltaGreen + deltaBlue * deltaBlue

    if (distance < shortestDistance) {
      shortestDistance = distance
      closest = candidate
    }
  }

  return closest.emoji
}

export function imageDataToEmojiGrid(imageData, targetWidth, targetHeight, palette = EMOJI_PALETTE) {
  const { data, width: sourceWidth, height: sourceHeight } = imageData

  if (!data || sourceWidth <= 0 || sourceHeight <= 0) {
    throw new Error('Image data is empty.')
  }
  if (targetWidth <= 0 || targetHeight <= 0) {
    throw new Error('Target dimensions must be greater than zero.')
  }

  const grid = []

  for (let y = 0; y < targetHeight; y += 1) {
    const rowStart = Math.floor((y * sourceHeight) / targetHeight)
    const rowEnd = Math.max(rowStart + 1, Math.floor(((y + 1) * sourceHeight) / targetHeight))
    let row = ''

    for (let x = 0; x < targetWidth; x += 1) {
      const colStart = Math.floor((x * sourceWidth) / targetWidth)
      const colEnd = Math.max(colStart + 1, Math.floor(((x + 1) * sourceWidth) / targetWidth))

      let redTotal = 0
      let greenTotal = 0
      let blueTotal = 0
      let samples = 0

      for (let sy = rowStart; sy < rowEnd; sy += 1) {
        for (let sx = colStart; sx < colEnd; sx += 1) {
          const index = (sy * sourceWidth + sx) * 4
          const alpha = data[index + 3] / 255

          redTotal += data[index] * alpha + 255 * (1 - alpha)
          greenTotal += data[index + 1] * alpha + 255 * (1 - alpha)
          blueTotal += data[index + 2] * alpha + 255 * (1 - alpha)
          samples += 1
        }
      }

      const averageRed = Math.round(redTotal / samples)
      const averageGreen = Math.round(greenTotal / samples)
      const averageBlue = Math.round(blueTotal / samples)

      row += nearestPaletteEmoji(averageRed, averageGreen, averageBlue, palette)
    }

    grid.push(row)
  }

  return grid
}

export function gridToText(grid) {
  return grid.join('\n')
}
