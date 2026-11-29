import { expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const appSource = readFileSync(new URL('./app.js', import.meta.url), 'utf8')

function setupApp() {
  const elements = new Map()
  function element(selector) {
    if (!elements.has(selector)) {
      const listeners = new Map()
      elements.set(selector, {
        value: '', files: [], style: {}, dataset: {}, hidden: false, textContent: '',
        classList: { toggle: vi.fn() },
        setAttribute: vi.fn(), focus: vi.fn(), click: vi.fn(),
        addEventListener(type, handler) { listeners.set(type, handler) },
        dispatch(type) { return listeners.get(type)?.({ target: this }) },
      })
    }
    return elements.get(selector)
  }

  const dialog = element('#recordDialog')
  dialog.showModal = vi.fn()
  let audio
  const recorders = []
  class FakeAudioInput {
    constructor(onVolume, onEnded) {
      this.onEnded = onEnded
      this.startFile = vi.fn(async (file, beforePlay) => {
        if (beforePlay) await beforePlay({ getAudioTracks: () => [{}] })
        return true
      })
      this.pausePlayback = vi.fn(() => true)
      this.resumePlayback = vi.fn(async () => true)
      this.stop = vi.fn()
      audio = this
    }
    setSensitivity() {}
  }
  class FakeRecorder {
    constructor(canvas, onSaved) {
      this.start = vi.fn()
      this.stop = vi.fn(() => onSaved())
      recorders.push(this)
    }
  }
  const context = {
    document: { querySelector: element, querySelectorAll: () => [], documentElement: {} },
    window: { addEventListener: vi.fn() },
    globalThis: null,
    setTimeout: vi.fn(),
    SonicCanvasAudio: { AudioInput: FakeAudioInput },
    SonicCanvasVisuals: { CanvasArt: class { updateAudio() {} setMode() {} } },
    SonicCanvasPoster: { capturePoster: vi.fn() },
    SonicCanvasRecording: { SoundtrackRecorder: FakeRecorder },
  }
  context.globalThis = context
  runInNewContext(appSource, context)
  return { element, dialog, getAudio: () => audio, recorders }
}

it.each([
  ['record', true],
  ['play', false],
])('asks before uploaded music and handles the %s choice', async (choice, shouldRecord) => {
  const app = setupApp()
  const file = { name: 'track.mp4' }
  app.element('#fileInput').files = [file]
  const change = app.element('#fileInput').dispatch('change')
  expect(app.dialog.showModal).toHaveBeenCalledOnce()
  expect(app.getAudio().startFile).not.toHaveBeenCalled()

  app.dialog.returnValue = choice
  app.dialog.dispatch('close')
  await change

  expect(app.getAudio().startFile).toHaveBeenCalledWith(file, shouldRecord ? expect.any(Function) : undefined)
  expect(app.recorders).toHaveLength(shouldRecord ? 1 : 0)
  if (shouldRecord) {
    expect(app.recorders[0].start).toHaveBeenCalledWith(expect.any(Object), file.name)
    app.getAudio().onEnded()
    expect(app.recorders[0].stop).toHaveBeenCalledOnce()
  }
})

it.each([
  ['record', true],
  ['play', false],
])('pauses uploaded music, finishes any %s recording, and resumes playback', async (choice, shouldRecord) => {
  const app = setupApp()
  const pauseButton = app.element('#pauseButton')
  expect(pauseButton.hidden).toBe(true)
  const file = { name: 'track.mp3' }
  app.element('#fileInput').files = [file]
  const change = app.element('#fileInput').dispatch('change')
  app.dialog.returnValue = choice
  app.dialog.dispatch('close')
  await change

  expect(pauseButton.hidden).toBe(false)
  expect(pauseButton.textContent).toBe('Pause music')
  await pauseButton.dispatch('click')
  expect(app.getAudio().pausePlayback).toHaveBeenCalledOnce()
  expect(pauseButton.textContent).toBe('Resume music')
  expect(app.recorders).toHaveLength(shouldRecord ? 1 : 0)
  if (shouldRecord) {
    expect(app.recorders[0].stop).toHaveBeenCalledOnce()
    expect(app.element('#status').textContent).toBe('Music paused. Video download started.')
  } else {
    expect(app.element('#status').textContent).toBe('Paused: track.mp3')
  }

  await pauseButton.dispatch('click')
  expect(app.getAudio().resumePlayback).toHaveBeenCalledOnce()
  expect(pauseButton.textContent).toBe('Pause music')
  expect(app.element('#status').textContent).toBe('Playing: track.mp3')
  if (shouldRecord) expect(app.recorders[0].start).toHaveBeenCalledOnce()

  app.getAudio().onEnded()
  expect(pauseButton.hidden).toBe(true)
})
