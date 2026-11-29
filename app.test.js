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
      this.stop = vi.fn()
      audio = this
    }
    setSensitivity() {}
  }
  class FakeRecorder {
    constructor() {
      this.start = vi.fn()
      this.stop = vi.fn()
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
