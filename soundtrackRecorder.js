(function (root) {
  'use strict'

  const formats = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ]

  /** Records the artwork and the uploaded song's Web Audio output together. */
  class SoundtrackRecorder {
    constructor(canvas, onSaved = () => {}, onError = () => {}) {
      this.canvas = canvas
      this.onSaved = onSaved
      this.onError = onError
      this.recorder = null
      this.stream = null
      this.chunks = []
      this.failed = false
    }

    start(audioStream, fileName) {
      if (!this.canvas?.captureStream || !root.MediaRecorder || !root.MediaStream) {
        throw new Error('RecordingUnavailable')
      }

      const video = this.canvas.captureStream(30)
      const tracks = [...video.getVideoTracks(), ...audioStream.getAudioTracks()]
      if (tracks.length < 2) {
        video.getTracks().forEach(track => track.stop())
        throw new Error('RecordingUnavailable')
      }

      const mimeType = formats.find(type => MediaRecorder.isTypeSupported?.(type))
      try {
        this.stream = new MediaStream(tracks)
        this.recorder = new MediaRecorder(this.stream, mimeType ? { mimeType, videoBitsPerSecond: 2500000 } : undefined)
        this.recorder.ondataavailable = event => {
          if (event.data?.size) this.chunks.push(event.data)
        }
        this.recorder.onerror = () => {
          this.failed = true
          this.onError()
        }
        this.recorder.onstop = () => {
          tracks.forEach(track => track.stop())
          if (this.failed) return
          if (!this.chunks.length) return this.onError()
          const type = this.recorder.mimeType || mimeType || 'video/webm'
          const blob = new Blob(this.chunks, { type })
          const url = URL.createObjectURL(blob)
          const base = fileName.replace(/\.(mp3|wav)$/i, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 50) || 'soundtrack'
          const extension = type.includes('mp4') ? 'mp4' : 'webm'
          const link = document.createElement('a')
          link.href = url
          link.download = `sonic-canvas-${base}.${extension}`
          document.body.append(link)
          link.click()
          link.remove()
          setTimeout(() => URL.revokeObjectURL(url), 10000)
          this.onSaved()
        }
        this.recorder.start(1000)
      } catch (error) {
        tracks.forEach(track => track.stop())
        this.stream = null
        this.recorder = null
        throw error
      }
    }

    stop() {
      if (this.recorder?.state === 'recording') this.recorder.stop()
    }
  }

  root.SonicCanvasRecording = Object.freeze({ SoundtrackRecorder })
})(globalThis)
