(function (root) {
  'use strict'

const { extractFrequencyBands, estimateDominantFrequency, detectBeat } = root.SonicCanvasMath

// The UI's 0–255 waveform meter uses average distance from silence (128).
function averageVolume(samples) {
  if (!samples?.length) return 0
  let total = 0
  for (const sample of samples) total += Math.abs(sample - 128)
  return Math.min(255, Math.round(total / samples.length * 2))
}

function namedError(name) {
  const error = new Error(name)
  error.name = name
  return error
}

/** Owns the Web Audio graph for either a microphone or a local music file. */
class AudioInput {
  constructor(onVolume, onEnded = () => {}, onAnalysis = () => {}) {
    this.onVolume = onVolume
    this.onEnded = onEnded
    this.onAnalysis = onAnalysis
    this.context = null
    this.analyser = null
    this.source = null
    this.stream = null
    this.player = null
    this.objectUrl = null
    this.frameId = null
    this.generation = 0
    this.energyHistory = []
    this.sensitivity = 1
    this.mediaPaused = false
  }

  setSensitivity(value) {
    this.sensitivity = Math.min(2.5, Math.max(0.5, Number(value) || 1))
  }

  async getContext() {
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!AudioContextClass) throw namedError('UnsupportedAudioError')
    if (!this.context) this.context = new AudioContextClass()
    await this.context.resume()
    return this.context
  }

  stop() {
    this.generation += 1
    if (this.frameId !== null) cancelAnimationFrame(this.frameId)
    this.frameId = null
    this.source?.disconnect()
    this.analyser?.disconnect()
    this.stream?.getTracks().forEach(track => track.stop())
    this.player?.pause()
    if (this.player) this.player.removeAttribute('src')
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl)
    this.source = null
    this.analyser = null
    this.stream = null
    this.player = null
    this.objectUrl = null
    this.energyHistory = []
    this.mediaPaused = false
    this.onVolume(0)
    this.onAnalysis({ bass: 0, mid: 0, treble: 0, dominantFrequency: 0, beat: false, dominantHz: 0, isBeat: false })
  }

  startMeter(generation) {
    const waveform = new Uint8Array(this.analyser.fftSize)
    const spectrum = new Uint8Array(this.analyser.frequencyBinCount)
    const tick = () => {
      if (generation !== this.generation || !this.analyser) return
      this.analyser.getByteTimeDomainData(waveform)
      this.analyser.getByteFrequencyData(spectrum)
      this.onVolume(Math.min(255, Math.round(averageVolume(waveform) * this.sensitivity)))

      const rawBands = extractFrequencyBands(spectrum, this.context.sampleRate, this.analyser.fftSize)
      const bands = Object.fromEntries(Object.entries(rawBands).map(([name, energy]) => [name, Math.min(1, energy * this.sensitivity)]))
      const dominantFrequency = estimateDominantFrequency(spectrum, this.context.sampleRate, this.analyser.fftSize)
      const beat = detectBeat(bands.bass, this.energyHistory)
      this.onAnalysis({ ...bands, dominantFrequency, beat, dominantHz: dominantFrequency, isBeat: beat })
      this.energyHistory.push(bands.bass)
      if (this.energyHistory.length > 60) this.energyHistory.shift()
      this.frameId = requestAnimationFrame(tick)
    }
    tick()
  }

  async startMicrophone() {
    this.stop()
    const generation = this.generation
    if (!navigator.mediaDevices?.getUserMedia) throw namedError('MicrophoneUnavailableError')
    try {
      const context = await this.getContext()
      if (generation !== this.generation) return false
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (generation !== this.generation) {
        stream.getTracks().forEach(track => track.stop())
        return false
      }
      this.stream = stream
      this.analyser = context.createAnalyser()
      this.analyser.fftSize = 2048
      this.source = context.createMediaStreamSource(stream)
      this.source.connect(this.analyser)
      this.startMeter(generation)
      return true
    } catch (error) {
      if (generation !== this.generation) return false
      this.stop()
      throw error
    }
  }

  async startFile(file, beforePlay) {
    if (!/\.(mp3|mp4)$/i.test(file?.name || '')) throw namedError('UnsupportedFileError')
    return this.startMedia(URL.createObjectURL(file), true, beforePlay)
  }

  pausePlayback() {
    if (!this.player || this.mediaPaused) return false
    this.player.pause()
    this.mediaPaused = true
    if (this.frameId !== null) cancelAnimationFrame(this.frameId)
    this.frameId = null
    this.energyHistory = []
    this.onVolume(0)
    this.onAnalysis({ bass: 0, mid: 0, treble: 0, dominantFrequency: 0, beat: false, dominantHz: 0, isBeat: false })
    return true
  }

  async resumePlayback() {
    const player = this.player
    const generation = this.generation
    if (!player || !this.mediaPaused) return false
    await this.getContext()
    if (generation !== this.generation || player !== this.player) return false
    await player.play()
    if (generation !== this.generation || player !== this.player) {
      player.pause()
      return false
    }
    this.mediaPaused = false
    this.startMeter(generation)
    return true
  }

  async startDemo() {
    try {
      return await this.startMedia('./demo.mp3')
    } catch (error) {
      if (error?.name === 'UnsupportedAudioError') throw error
      return this.startMedia('./demo.m4a')
    }
  }

  async startMedia(src, revokeOnStop = false, beforePlay) {
    this.stop()
    const generation = this.generation
    if (revokeOnStop) this.objectUrl = src
    try {
      const context = await this.getContext()
      if (generation !== this.generation) return false
      this.player = new Audio()
      this.player.src = src
      this.analyser = context.createAnalyser()
      this.analyser.fftSize = 2048
      this.source = context.createMediaElementSource(this.player)
      this.source.connect(this.analyser)
      this.analyser.connect(context.destination)
      if (beforePlay) {
        const recordingOutput = context.createMediaStreamDestination()
        this.analyser.connect(recordingOutput)
        await beforePlay(recordingOutput.stream)
        if (generation !== this.generation) return false
      }
      this.player.addEventListener('ended', () => {
        if (generation !== this.generation) return
        this.stop()
        this.onEnded()
      }, { once: true })
      await this.player.play()
      if (generation !== this.generation) return false
      this.startMeter(generation)
      return true
    } catch (error) {
      if (generation !== this.generation) return false
      this.stop()
      throw error
    }
  }

  async close() {
    this.stop()
    if (this.context) await this.context.close()
    this.context = null
  }
}

root.SonicCanvasAudio = Object.freeze({ AudioInput })
})(globalThis)
