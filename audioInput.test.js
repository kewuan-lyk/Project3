import { afterEach, describe, expect, it, vi } from 'vitest'
import './audioMath.js'
import './audioInput.js'
const { AudioInput } = globalThis.SonicCanvasAudio

afterEach(() => vi.unstubAllGlobals())

describe('AudioInput', () => {
  it('reports an unavailable microphone without starting audio', async () => {
    vi.stubGlobal('navigator', {})
    const input = new AudioInput(() => {})
    await expect(input.startMicrophone()).rejects.toMatchObject({ name: 'MicrophoneUnavailableError' })
  })

  it.each(['NotAllowedError', 'NotFoundError'])('passes through %s for a friendly UI message', async name => {
    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error(name), { name })) },
    })
    vi.stubGlobal('AudioContext', class { async resume() {} })
    const input = new AudioInput(() => {})
    await expect(input.startMicrophone()).rejects.toMatchObject({ name })
  })

  it('accepts WAV playback and sends its waveform through the meter', async () => {
    const onVolume = vi.fn()
    const onAnalysis = vi.fn()
    const analyser = {
      fftSize: 2048,
      frequencyBinCount: 1024,
      getByteFrequencyData: data => { data.fill(0); data[19] = 255 },
      getByteTimeDomainData: data => data.fill(192),
      connect: vi.fn(),
      disconnect: vi.fn(),
    }
    const source = { connect: vi.fn(), disconnect: vi.fn() }
    const destination = {}
    vi.stubGlobal('AudioContext', class {
      destination = destination
      sampleRate = 48000
      async resume() {}
      createAnalyser() { return analyser }
      createMediaElementSource() { return source }
    })
    vi.stubGlobal('Audio', class {
      addEventListener() {}
      async play() {}
      pause() {}
      removeAttribute() {}
    })
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:test', revokeObjectURL: vi.fn() })
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', vi.fn())

    const input = new AudioInput(onVolume, () => {}, onAnalysis)
    expect(await input.startFile({ name: 'song.wav' })).toBe(true)
    expect(source.connect).toHaveBeenCalledWith(analyser)
    expect(analyser.connect).toHaveBeenCalledWith(destination)
    expect(onVolume).toHaveBeenLastCalledWith(128)
    expect(onAnalysis).toHaveBeenLastCalledWith(expect.objectContaining({
      bass: 0,
      dominantFrequency: 445,
      beat: false,
    }))
    expect(onAnalysis.mock.lastCall[0].mid).toBeGreaterThan(0)
    input.stop()
  })
})
