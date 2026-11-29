(function (root) {
  'use strict'

  /**
   * Average 0–255 FFT bins into normalized bass, mid, and treble energy.
   * Bin i represents i * sampleRate / fftSize Hz. Empty bands return 0.
   */
  function extractFrequencyBands(frequencyData, sampleRate, fftSize) {
    const empty = { bass: 0, mid: 0, treble: 0 }
    if (!frequencyData?.length || !Number.isFinite(sampleRate) || sampleRate <= 0 ||
        !Number.isFinite(fftSize) || fftSize <= 0) return empty

    const totals = { bass: 0, mid: 0, treble: 0 }
    const counts = { bass: 0, mid: 0, treble: 0 }
    for (let index = 0; index < frequencyData.length; index += 1) {
      const frequency = index * sampleRate / fftSize
      if (frequency < 20) continue
      const band = frequency < 250 ? 'bass' : frequency < 2000 ? 'mid' : 'treble'
      const value = Number.isFinite(frequencyData[index]) ? frequencyData[index] : 0
      totals[band] += Math.min(255, Math.max(0, value)) / 255
      counts[band] += 1
    }

    return {
      bass: counts.bass ? totals.bass / counts.bass : 0,
      mid: counts.mid ? totals.mid / counts.mid : 0,
      treble: counts.treble ? totals.treble / counts.treble : 0,
    }
  }

  /** Return the loudest FFT bin's frequency in whole Hz, or 0 for silence. */
  function estimateDominantFrequency(frequencyData, sampleRate, fftSize) {
    if (!frequencyData?.length || !Number.isFinite(sampleRate) || sampleRate <= 0 ||
        !Number.isFinite(fftSize) || fftSize <= 0) return 0

    let loudestValue = 0
    let loudestIndex = 0
    for (let index = 0; index < frequencyData.length; index += 1) {
      const value = frequencyData[index]
      if (value > loudestValue) {
        loudestValue = value
        loudestIndex = index
      }
    }
    return loudestValue > 0 ? Math.round(loudestIndex * sampleRate / fftSize) : 0
  }

  /** Require a bass pulse to beat both the recent average and the noise floor. */
  function detectBeat(currentBass, energyHistory, threshold = 1.3) {
    const noiseFloor = 0.15
    if (!Number.isFinite(currentBass) || currentBass <= noiseFloor ||
        !Number.isFinite(threshold) || threshold <= 0 || !energyHistory?.length) return false

    let total = 0
    let count = 0
    for (const energy of energyHistory) {
      if (Number.isFinite(energy) && energy >= 0) {
        total += energy
        count += 1
      }
    }
    // A silent history should not make every tiny rise count as a beat.
    return count > 0 && currentBass > Math.max(total / count, noiseFloor) * threshold
  }

  const api = Object.freeze({ extractFrequencyBands, estimateDominantFrequency, detectBeat })
  root.SonicCanvasMath = api
  if (typeof module === 'object' && module.exports) {
    module.exports.extractFrequencyBands = extractFrequencyBands
    module.exports.estimateDominantFrequency = estimateDominantFrequency
    module.exports.detectBeat = detectBeat
  }
})(globalThis)
