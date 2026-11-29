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

  it('accepts MP4 playback and sends its waveform through the meter', async () => {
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
    const recordingStream = { getAudioTracks: () => [{}] }
    const recordingOutput = { stream: recordingStream }
    vi.stubGlobal('AudioContext', class {
      destination = destination
      sampleRate = 48000
      async resume() {}
      createAnalyser() { return analyser }
      createMediaElementSource() { return source }
      createMediaStreamDestination() { return recordingOutput }
    })
    const player = { addEventListener: vi.fn(), play: vi.fn().mockResolvedValue(), pause: vi.fn(), removeAttribute: vi.fn() }
    vi.stubGlobal('Audio', class { constructor() { return player } })
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:test', revokeObjectURL: vi.fn() })
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', vi.fn())

    const input = new AudioInput(onVolume, () => {}, onAnalysis)
    const beforePlay = vi.fn()
    expect(await input.startFile({ name: 'song.mp4' }, beforePlay)).toBe(true)
    expect(source.connect).toHaveBeenCalledWith(analyser)
    expect(analyser.connect).toHaveBeenCalledWith(destination)
    expect(analyser.connect).toHaveBeenCalledWith(recordingOutput)
    expect(beforePlay).toHaveBeenCalledWith(recordingStream)
    expect(onVolume).toHaveBeenLastCalledWith(128)
    expect(onAnalysis).toHaveBeenLastCalledWith(expect.objectContaining({
      bass: 0,
      dominantFrequency: 445,
      beat: false,
    }))
    expect(onAnalysis.mock.lastCall[0].mid).toBeGreaterThan(0)
    expect(input.pausePlayback()).toBe(true)
    expect(player.pause).toHaveBeenCalledOnce()
    expect(onVolume).toHaveBeenLastCalledWith(0)
    expect(onAnalysis).toHaveBeenLastCalledWith(expect.objectContaining({ bass: 0, isBeat: false }))
    expect(URL.revokeObjectURL).not.toHaveBeenCalled()
    expect(await input.resumePlayback()).toBe(true)
    expect(player.play).toHaveBeenCalledTimes(2)
    expect(onVolume).toHaveBeenLastCalledWith(128)
    input.stop()
  })

  it('rejects WAV uploads', async () => {
    const input = new AudioInput(() => {})
    await expect(input.startFile({ name: 'song.wav' })).rejects.toMatchObject({ name: 'UnsupportedFileError' })
  })

  it('applies sensitivity to the meter and frequency bands without exceeding their ranges', () => {
    const onVolume = vi.fn()
    const onAnalysis = vi.fn()
    const input = new AudioInput(onVolume, () => {}, onAnalysis)
    input.setSensitivity(2.5)
    input.context = { sampleRate: 48000 }
    input.analyser = {
      fftSize: 2048,
      frequencyBinCount: 1024,
      getByteTimeDomainData: data => data.fill(192),
      getByteFrequencyData: data => data.fill(255),
    }
    vi.stubGlobal('requestAnimationFrame', () => 1)
    input.startMeter(input.generation)
    expect(onVolume).toHaveBeenLastCalledWith(255)
    expect(onAnalysis).toHaveBeenLastCalledWith(expect.objectContaining({ bass: 1, mid: 1, treble: 1 }))
    input.setSensitivity(0.5)
    input.startMeter(input.generation)
    expect(onVolume).toHaveBeenLastCalledWith(64)
    expect(onAnalysis.mock.lastCall[0].mid).toBeGreaterThan(0)
    expect(onAnalysis.mock.lastCall[0].mid).toBeLessThan(1)
  })

  it('plays the bundled demo through the analyser', async () => {
    const player = { src: '', addEventListener: vi.fn(), play: vi.fn().mockResolvedValue(), pause: vi.fn(), removeAttribute: vi.fn() }
    const analyser = { fftSize: 2048, frequencyBinCount: 1024, getByteTimeDomainData: data => data.fill(128), getByteFrequencyData: data => data.fill(0), connect: vi.fn(), disconnect: vi.fn() }
    const source = { connect: vi.fn(), disconnect: vi.fn() }
    vi.stubGlobal('Audio', class { constructor() { return player } })
    vi.stubGlobal('AudioContext', class {
      sampleRate = 48000
      destination = {}
      async resume() {}
      createAnalyser() { return analyser }
      createMediaElementSource() { return source }
    })
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    const input = new AudioInput(() => {})
    expect(await input.startDemo()).toBe(true)
    expect(player.src).toBe('./demo.mp3')
    expect(source.connect).toHaveBeenCalledWith(analyser)
    expect(player.play).toHaveBeenCalledOnce()
    input.stop()
  })

  it('falls back to the M4A demo when MP3 playback fails', async () => {
    const sources = []
    vi.stubGlobal('Audio', class {
      set src(value) { this.source = value; sources.push(value) }
      addEventListener() {}
      play() { return this.source.endsWith('.mp3') ? Promise.reject(new Error('Unsupported format')) : Promise.resolve() }
      pause() {}
      removeAttribute() {}
    })
    vi.stubGlobal('AudioContext', class {
      sampleRate = 48000
      destination = {}
      async resume() {}
      createAnalyser() {
        return { fftSize: 2048, frequencyBinCount: 1024, getByteTimeDomainData: data => data.fill(128), getByteFrequencyData: data => data.fill(0), connect() {}, disconnect() {} }
      }
      createMediaElementSource() { return { connect() {}, disconnect() {} } }
    })
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    const input = new AudioInput(() => {})
    expect(await input.startDemo()).toBe(true)
    expect(sources).toEqual(['./demo.mp3', './demo.m4a'])
    input.stop()
  })
})
