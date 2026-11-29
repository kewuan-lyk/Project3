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
      this.onVolume(averageVolume(waveform))

      const bands = extractFrequencyBands(spectrum, this.context.sampleRate, this.analyser.fftSize)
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

  async startFile(file) {
    if (!/\.(mp3|wav)$/i.test(file?.name || '')) throw namedError('UnsupportedFileError')
    this.stop()
    const generation = this.generation
    try {
      const context = await this.getContext()
      if (generation !== this.generation) return false
      this.objectUrl = URL.createObjectURL(file)
      this.player = new Audio()
      this.player.src = this.objectUrl
      this.analyser = context.createAnalyser()
      this.analyser.fftSize = 2048
      this.source = context.createMediaElementSource(this.player)
      this.source.connect(this.analyser)
      this.analyser.connect(context.destination)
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
