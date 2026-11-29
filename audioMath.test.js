import { describe, expect, it } from 'vitest'
import { detectBeat, estimateDominantFrequency, extractFrequencyBands } from './audioMath.js'

describe('audioMath', () => {
  it('returns safe zero values for silence', () => {
    const silent = new Uint8Array(1024)
    const bands = extractFrequencyBands(silent, 48000, 2048)
    expect(bands).toEqual({ bass: 0, mid: 0, treble: 0 })
    expect(Object.values(bands).every(Number.isFinite)).toBe(true)
    expect(estimateDominantFrequency(silent, 48000, 2048)).toBe(0)
  })

  it('places energy around 100 Hz in bass, not treble', () => {
    const sampleRate = 48000
    const fftSize = 2048
    const data = new Uint8Array(fftSize / 2)
    for (let index = 0; index < data.length; index += 1) {
      const frequency = index * sampleRate / fftSize
      if (frequency >= 20 && frequency < 250) data[index] = 255
    }
    const bands = extractFrequencyBands(data, sampleRate, fftSize)
    expect(bands.bass).toBeGreaterThan(0.9)
    expect(bands.mid).toBe(0)
    expect(bands.treble).toBe(0)
  })

  it('estimates the loudest bin in Hz within half an FFT bin', () => {
    const sampleRate = 44100
    const fftSize = 2048
    const targetHz = 440
    const bin = Math.round(targetHz * fftSize / sampleRate)
    const data = new Uint8Array(fftSize / 2)
    data[bin] = 240
    expect(Math.abs(estimateDominantFrequency(data, sampleRate, fftSize) - targetHz))
      .toBeLessThanOrEqual(sampleRate / fftSize / 2)
  })

  it('detects a sudden bass pulse above a steady history', () => {
    const history = [0.2, 0.21, 0.19, 0.2]
    expect(detectBeat(0.2, history)).toBe(false)
    expect(detectBeat(0.5, history)).toBe(true)
    expect(detectBeat(0.1, history)).toBe(false)
  })

  it('does not mistake a small rise after silence for a beat', () => {
    const silentHistory = [0, 0, 0, 0]
    expect(detectBeat(0.16, silentHistory)).toBe(false)
    expect(detectBeat(0.3, silentHistory)).toBe(true)
  })
})
