import { describe, expect, it } from 'vitest'
import {
  deriveOutputSize,
  gridToText,
  imageDataToEmojiGrid,
  nearestPaletteEmoji,
} from './emojiArt.js'

describe('deriveOutputSize', () => {
  it('keeps square images square', () => {
    expect(deriveOutputSize(1024, 1024, 50)).toEqual({ width: 50, height: 50 })
  })

  it('sets width as dominant for landscape images', () => {
    expect(deriveOutputSize(1920, 1080, 50)).toEqual({ width: 50, height: 28 })
  })

  it('sets height as dominant for portrait images', () => {
    expect(deriveOutputSize(1080, 1920, 50)).toEqual({ width: 28, height: 50 })
  })
})

describe('nearestPaletteEmoji', () => {
  it('maps near-white colors to white square', () => {
    expect(nearestPaletteEmoji(252, 252, 252)).toBe('⬜')
  })

  it('maps near-black colors to black square', () => {
    expect(nearestPaletteEmoji(5, 10, 18)).toBe('⬛')
  })
})

describe('imageDataToEmojiGrid', () => {
  it('maps a simple 2x2 image to expected emojis', () => {
    const pixels = new Uint8ClampedArray([
      255, 0, 0, 255, 0, 0, 255, 255,
      255, 255, 255, 255, 0, 0, 0, 255,
    ])

    const grid = imageDataToEmojiGrid(
      { data: pixels, width: 2, height: 2 },
      2,
      2,
    )

    expect(grid).toEqual(['🟥🟦', '⬜⬛'])
    expect(gridToText(grid)).toBe('🟥🟦\n⬜⬛')
  })
})
