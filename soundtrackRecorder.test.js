import { afterEach, expect, it, vi } from 'vitest'
import './soundtrackRecorder.js'

const { SoundtrackRecorder } = globalThis.SonicCanvasRecording

afterEach(() => vi.unstubAllGlobals())

it('records canvas video with uploaded audio and downloads when playback ends', () => {
  const videoTrack = { stop: vi.fn() }
  const audioTrack = { stop: vi.fn() }
  let recorder
  class FakeMediaRecorder {
    static isTypeSupported = type => type.startsWith('video/webm')
    constructor(stream) {
      this.stream = stream
      this.mimeType = 'video/webm'
      this.state = 'inactive'
      recorder = this
    }
    start() { this.state = 'recording' }
    stop() {
      this.state = 'inactive'
      this.ondataavailable({ data: new Blob(['video'], { type: 'video/webm' }) })
      this.onstop()
    }
  }
  const link = { click: vi.fn(), remove: vi.fn() }
  vi.stubGlobal('MediaRecorder', FakeMediaRecorder)
  vi.stubGlobal('MediaStream', class {
    constructor(tracks) { this.tracks = tracks }
    getTracks() { return this.tracks }
  })
  vi.stubGlobal('document', { createElement: () => link, body: { append: vi.fn() } })
  vi.stubGlobal('URL', { createObjectURL: () => 'blob:video', revokeObjectURL: vi.fn() })
  vi.stubGlobal('setTimeout', vi.fn())

  const onSaved = vi.fn()
  const capture = new SoundtrackRecorder({ captureStream: () => ({ getVideoTracks: () => [videoTrack] }) }, onSaved)
  capture.start({ getAudioTracks: () => [audioTrack] }, 'my song.mp4')
  expect(recorder.stream.getTracks()).toEqual([videoTrack, audioTrack])
  capture.stop()
  expect(link.download).toBe('sonic-canvas-my-song.webm')
  expect(link.click).toHaveBeenCalledOnce()
  expect(onSaved).toHaveBeenCalledOnce()
  expect(videoTrack.stop).toHaveBeenCalledOnce()
  expect(audioTrack.stop).toHaveBeenCalledOnce()
})
