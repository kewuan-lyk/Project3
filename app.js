const { AudioInput } = globalThis.SonicCanvasAudio
const { CanvasArt } = globalThis.SonicCanvasVisuals
const { capturePoster } = globalThis.SonicCanvasPoster
const { SoundtrackRecorder } = globalThis.SonicCanvasRecording

const translations = {
  en: {
    eyebrow: 'LIVE AUDIO ART', modeLabel: 'VISUAL MODE', nebulaMode: 'Nebula Pulse', terrainMode: 'Wave Terrain',
    volume: 'INPUT LEVEL', sensitivityLabel: 'SENSITIVITY', bassLabel: 'Bass', midLabel: 'Mid', trebleLabel: 'Treble', pitchLabel: 'Pitch',
    controlsLabel: 'Sonic Canvas controls', canvasLabel: 'Audio reactive generative art', analysisLabel: 'Frequency analysis', languageLabel: 'Language',
    micButton: 'Turn on microphone', micOffButton: 'Turn off microphone', uploadButton: 'Upload music', pauseButton: 'Pause music', resumeButton: 'Resume music', demoButton: 'Play Demo Track', demoOffButton: 'Stop Demo Track', captureButton: 'Capture Poster', fileLabel: 'Choose an MP3 or MP4 file',
    panelHide: 'Hide controls', panelShow: 'Show controls', capturing: 'Rendering your poster…', posterSaved: 'Poster download started.', posterFailed: 'Could not save the poster. Please try again.',
    ready: 'Choose an audio source to begin.', requesting: 'Requesting microphone access…', micReady: 'Microphone is on. Try speaking or clapping.',
    micStopped: 'Microphone is off.', loading: 'Loading your music…', playing: 'Playing: {name}', demoPlaying: 'Playing demo: Ghosts & Heroes', demoStopped: 'Demo stopped.', demoFailed: 'Could not play the demo. Check that demo.mp3 is beside index.html, then try again.', ended: 'Playback ended. Choose another audio source.',
    micDenied: 'Microphone access was denied. Allow it in your browser settings and try again.',
    micMissing: 'No microphone was found. Connect one and try again.', micBusy: 'The microphone could not be started. Check whether another app is using it.',
    micUnavailable: 'Microphone access is unavailable here. Open this page on localhost or HTTPS.',
    audioUnavailable: 'Your browser does not support Web Audio. Try a current browser.',
    canvasUnavailable: 'This browser does not support Canvas 2D. Audio controls are still available.',
    micFailed: 'Could not start the microphone. Please check your device and try again.',
    fileType: 'Please choose an MP3 or MP4 file.', fileFailed: 'Could not play this file. Try another MP3 or MP4 file with a supported audio track.',
    recordTitle: 'Record the full soundtrack?', recordDescription: 'Save the animated artwork with your music as a video. Recording ends when the song ends.',
    playOnlyButton: 'Play only', recordButton: 'Record & play', recording: 'Recording artwork and music: {name}', paused: 'Paused: {name}', pausedSaved: 'Music paused. Video download started.', resumeFailed: 'Could not resume the music. Please try again.', recordSaving: 'Finishing your video…', recordSaved: 'Video download started.', recordFailed: 'Could not save the video. Please try again.', recordUnavailable: 'Video recording is unavailable in this browser. Your music is still playing.',
    guideButton: 'User guide', guideClose: 'Close guide', guideEyebrow: 'GET STARTED', guideTitle: 'User guide', guideIntro: 'Make sound, shape the artwork, and save what you create.',
    guideSourceTitle: '1 · Choose a sound source', guideSourceBody: 'Turn on your microphone, upload an MP3/MP4 file, or play the built-in demo. Allow microphone access when your browser asks.',
    guideModeTitle: '2 · Switch visual modes', guideModeBody: 'Nebula Pulse reacts with a glowing ring and particles; Wave Terrain draws layered sound waves.',
    guideSensitivityTitle: '3 · Adjust sensitivity', guideSensitivityBody: 'Move the 0.5x–2.5x slider to make quiet sound subtler or the artwork more intense.',
    guideDataTitle: '4 · Read the signal', guideDataBody: 'Input Level shows 0–255 volume. Bass, Mid, and Treble show energy; Pitch shows the strongest frequency in Hz.',
    guideSaveTitle: '5 · Save your work', guideSaveBody: 'Capture Poster downloads a PNG. Record & play saves a video when the song ends or you pause it; resuming the song does not restart recording.',
    guideClearTitle: '6 · Enjoy a clean canvas', guideClearBody: 'Use the top-right menu button or press Space outside controls to hide or show the panel.',
  },
  zh: {
    eyebrow: '实时声音艺术', modeLabel: '视觉模式', nebulaMode: '星云脉冲', terrainMode: '声波山脉',
    volume: '输入音量', sensitivityLabel: '敏感度', bassLabel: '低音', midLabel: '中音', trebleLabel: '高音', pitchLabel: '主频率',
    controlsLabel: '声波画布控制栏', canvasLabel: '随声音变化的生成式艺术', analysisLabel: '频率分析', languageLabel: '语言',
    micButton: '开启麦克风', micOffButton: '关闭麦克风', uploadButton: '上传音乐', pauseButton: '暂停音乐', resumeButton: '继续播放', demoButton: '播放内置示例音乐', demoOffButton: '停止示例音乐', captureButton: '保存海报', fileLabel: '选择 MP3 或 MP4 文件',
    panelHide: '隐藏控制栏', panelShow: '展开控制栏', capturing: '正在生成海报…', posterSaved: '海报已开始下载。', posterFailed: '无法保存海报，请重试。',
    ready: '选择声音来源，开始绘画。', requesting: '正在请求麦克风权限…', micReady: '麦克风已开启，试着说话或拍手。',
    micStopped: '麦克风已关闭。', loading: '正在载入音乐…', playing: '正在播放：{name}', demoPlaying: '正在播放示例：Ghosts & Heroes', demoStopped: '示例音乐已停止。', demoFailed: '无法播放示例音乐。请确认 demo.mp3 与 index.html 在同一目录，然后重试。', ended: '播放结束，可以继续选择声音来源。',
    micDenied: '麦克风权限被拒绝。请在浏览器设置中允许访问后重试。',
    micMissing: '没有找到麦克风。请连接麦克风后重试。', micBusy: '无法启动麦克风。请检查是否被其他应用占用。',
    micUnavailable: '这里无法使用麦克风。请通过 localhost 或 HTTPS 打开网页。',
    audioUnavailable: '浏览器不支持 Web Audio。请使用较新的浏览器。',
    canvasUnavailable: '浏览器不支持 Canvas 2D，但声音控制仍可使用。',
    micFailed: '无法开启麦克风，请检查设备后重试。',
    fileType: '请选择 MP3 或 MP4 文件。', fileFailed: '无法播放这个文件，请换一个含有受支持音轨的 MP3 或 MP4 文件试试。',
    recordTitle: '记录完整的音乐波动画面吗？', recordDescription: '将动态画布和音乐一起保存为视频，歌曲结束时自动停止录制。',
    playOnlyButton: '只播放', recordButton: '录制并播放', recording: '正在录制画面和音乐：{name}', paused: '已暂停：{name}', pausedSaved: '音乐已暂停，视频已开始下载。', resumeFailed: '无法继续播放音乐，请重试。', recordSaving: '正在完成视频…', recordSaved: '视频已开始下载。', recordFailed: '无法保存视频，请重试。', recordUnavailable: '此浏览器无法录制视频，但音乐会继续播放。',
    guideButton: '使用指南', guideClose: '关闭指南', guideEyebrow: '快速上手', guideTitle: '使用指南', guideIntro: '用声音塑造画面，保存你的作品。',
    guideSourceTitle: '1 · 选择声音来源', guideSourceBody: '开启麦克风、上传 MP3/MP4 文件，或播放内置示例。浏览器询问时请允许麦克风权限。',
    guideModeTitle: '2 · 切换视觉模式', guideModeBody: '星云脉冲会生成发光圆环与粒子；声波山脉会绘制层叠的波浪线。',
    guideSensitivityTitle: '3 · 调节敏感度', guideSensitivityBody: '拖动 0.5x–2.5x 滑块，让安静声音的效果更轻柔或让画面更强烈。',
    guideDataTitle: '4 · 读懂声音数据', guideDataBody: '输入音量显示 0–255 的数值；低音、中音、高音显示能量；主频率以 Hz 显示最强频率。',
    guideSaveTitle: '5 · 保存作品', guideSaveBody: '点击“保存海报”下载 PNG。选择“录制并播放”后，歌曲结束或暂停时会导出视频；继续播放不会重新开始录制。',
    guideClearTitle: '6 · 展示纯净画布', guideClearBody: '点击右上角菜单按钮，或在控件外按空格键，隐藏或展开控制栏。',
  },
  es: {
    eyebrow: 'ARTE DE AUDIO EN VIVO', modeLabel: 'MODO VISUAL', nebulaMode: 'Pulso nebular', terrainMode: 'Terreno sonoro',
    volume: 'NIVEL DE ENTRADA', sensitivityLabel: 'SENSIBILIDAD', bassLabel: 'Graves', midLabel: 'Medios', trebleLabel: 'Agudos', pitchLabel: 'Frecuencia',
    controlsLabel: 'Controles de Sonic Canvas', canvasLabel: 'Arte generativo que responde al sonido', analysisLabel: 'Análisis de frecuencias', languageLabel: 'Idioma',
    micButton: 'Activar micrófono', micOffButton: 'Desactivar micrófono', uploadButton: 'Subir música', pauseButton: 'Pausar música', resumeButton: 'Continuar música', demoButton: 'Reproducir demo', demoOffButton: 'Detener demo', captureButton: 'Capturar póster', fileLabel: 'Elegir un archivo MP3 o MP4',
    panelHide: 'Ocultar controles', panelShow: 'Mostrar controles', capturing: 'Creando el póster…', posterSaved: 'La descarga del póster ha comenzado.', posterFailed: 'No se pudo guardar el póster. Inténtalo de nuevo.',
    ready: 'Elige una fuente de audio para empezar.', requesting: 'Solicitando acceso al micrófono…', micReady: 'El micrófono está activo. Habla o da una palmada.',
    micStopped: 'El micrófono está apagado.', loading: 'Cargando tu música…', playing: 'Reproduciendo: {name}', demoPlaying: 'Reproduciendo demo: Ghosts & Heroes', demoStopped: 'Demo detenida.', demoFailed: 'No se pudo reproducir la demo. Comprueba que demo.mp3 esté junto a index.html.', ended: 'Terminó la reproducción. Elige otra fuente de audio.',
    micDenied: 'Se denegó el acceso al micrófono. Permítelo en el navegador e inténtalo de nuevo.',
    micMissing: 'No se encontró ningún micrófono. Conecta uno e inténtalo de nuevo.', micBusy: 'No se pudo iniciar el micrófono. Comprueba si otra aplicación lo está usando.',
    micUnavailable: 'El micrófono no está disponible aquí. Abre la página en localhost o HTTPS.',
    audioUnavailable: 'Tu navegador no admite Web Audio. Prueba con un navegador actualizado.',
    canvasUnavailable: 'Este navegador no admite Canvas 2D. Los controles de audio siguen disponibles.',
    micFailed: 'No se pudo iniciar el micrófono. Revisa el dispositivo e inténtalo de nuevo.',
    fileType: 'Elige un archivo MP3 o MP4.', fileFailed: 'No se pudo reproducir el archivo. Prueba con otro MP3 o MP4 que tenga una pista de audio compatible.',
    recordTitle: '¿Grabar toda la canción?', recordDescription: 'Guarda el arte animado con la música en un video. La grabación termina cuando acaba la canción.',
    playOnlyButton: 'Solo reproducir', recordButton: 'Grabar y reproducir', recording: 'Grabando arte y música: {name}', paused: 'En pausa: {name}', pausedSaved: 'Música en pausa. Comenzó la descarga del video.', resumeFailed: 'No se pudo reanudar la música. Inténtalo de nuevo.', recordSaving: 'Finalizando el video…', recordSaved: 'Comenzó la descarga del video.', recordFailed: 'No se pudo guardar el video. Inténtalo de nuevo.', recordUnavailable: 'Este navegador no puede grabar video. La música seguirá sonando.',
    guideButton: 'Guía de uso', guideClose: 'Cerrar guía', guideEyebrow: 'PRIMEROS PASOS', guideTitle: 'Guía de uso', guideIntro: 'Crea arte con sonido y guarda tu obra.',
    guideSourceTitle: '1 · Elige una fuente de audio', guideSourceBody: 'Activa el micrófono, sube un archivo MP3/MP4 o reproduce la demo. Permite el acceso al micrófono cuando el navegador lo solicite.',
    guideModeTitle: '2 · Cambia el modo visual', guideModeBody: 'Pulso nebular crea un anillo luminoso y partículas; Terreno sonoro dibuja ondas superpuestas.',
    guideSensitivityTitle: '3 · Ajusta la sensibilidad', guideSensitivityBody: 'Mueve el control de 0.5x a 2.5x para suavizar o intensificar la reacción al sonido.',
    guideDataTitle: '4 · Lee la señal', guideDataBody: 'El nivel de entrada muestra el volumen de 0 a 255. Graves, Medios y Agudos indican energía; Frecuencia muestra el pico en Hz.',
    guideSaveTitle: '5 · Guarda tu obra', guideSaveBody: 'Capturar póster descarga un PNG. Grabar y reproducir guarda el video al terminar o pausar la canción; al continuar no se reinicia la grabación.',
    guideClearTitle: '6 · Despeja el lienzo', guideClearBody: 'Usa el botón de menú arriba a la derecha o pulsa Espacio fuera de los controles para ocultar o mostrar el panel.',
  },
}

const canvas = document.querySelector('#artCanvas')
const panel = document.querySelector('#controlPanel')
const panelToggle = document.querySelector('#panelToggle')
const guideButton = document.querySelector('#guideButton')
const guideDialog = document.querySelector('#guideDialog')
const guideClose = document.querySelector('#guideClose')
const captureButton = document.querySelector('#captureButton')
const languageSelect = document.querySelector('#language')
const statusElement = document.querySelector('#status')
const fileInput = document.querySelector('#fileInput')
const recordDialog = document.querySelector('#recordDialog')
const micButton = document.querySelector('#micButton')
const pauseButton = document.querySelector('#pauseButton')
const demoButton = document.querySelector('#demoButton')
const sensitivityInput = document.querySelector('#sensitivity')
const sensitivityValue = document.querySelector('#sensitivityValue')
const nebulaButton = document.querySelector('#nebulaButton')
const terrainButton = document.querySelector('#terrainButton')
const modeSwitch = document.querySelector('#modeSwitch')
const volumeElement = document.querySelector('#volume')
const levelFill = document.querySelector('#levelFill')
const bassElement = document.querySelector('#bass')
const midElement = document.querySelector('#mid')
const trebleElement = document.querySelector('#treble')
const pitchElement = document.querySelector('#pitch')
const analysisGroup = document.querySelector('#analysis')
let language = 'en'
let mode = 'nebula'
let micActive = false
let micPending = false
let demoActive = false
let demoPending = false
let fileActive = false
let filePaused = false
let fileName = ''
let sourceRequest = 0
let statusKey = 'ready'
let statusName = ''
let statusIsError = false
let panelHidden = false
let art = null
let latestAnalysis = { bass: 0, mid: 0, treble: 0, dominantHz: 0 }
let activeRecording = null

function translate(key, name = '') {
  return (translations[language][key] || translations.en[key] || key).replace('{name}', name)
}

function renderStatus() {
  statusElement.textContent = translate(statusKey, statusName)
  statusElement.classList.toggle('error', statusIsError)
}

function setStatus(key, isError = false, name = '') {
  statusKey = key
  statusIsError = isError
  statusName = name
  renderStatus()
}

function askRecordSoundtrack() {
  if (!recordDialog.showModal) return Promise.resolve(window.confirm(translate('recordDescription')))
  return new Promise(resolve => {
    recordDialog.returnValue = 'play'
    recordDialog.addEventListener('close', () => resolve(recordDialog.returnValue === 'record'), { once: true })
    recordDialog.showModal()
  })
}

function stopRecording() {
  const recording = activeRecording
  activeRecording = null
  recording?.stop()
  return Boolean(recording)
}

function updateMicButton() {
  micButton.textContent = translate(micActive || micPending ? 'micOffButton' : 'micButton')
  micButton.setAttribute('aria-pressed', String(micActive || micPending))
}

function updateDemoButton() {
  demoButton.textContent = translate(demoActive || demoPending ? 'demoOffButton' : 'demoButton')
  demoButton.setAttribute('aria-pressed', String(demoActive || demoPending))
}

function updatePauseButton() {
  pauseButton.hidden = !fileActive
  pauseButton.textContent = translate(filePaused ? 'resumeButton' : 'pauseButton')
  pauseButton.setAttribute('aria-pressed', String(filePaused))
}

function clearFilePlayback() {
  fileActive = false
  filePaused = false
  fileName = ''
  updatePauseButton()
}

function updatePanelToggle() {
  const label = translate(panelHidden ? 'panelShow' : 'panelHide')
  panelToggle.setAttribute('aria-label', label)
  panelToggle.setAttribute('title', label)
  panelToggle.setAttribute('aria-expanded', String(!panelHidden))
  panelToggle.classList.toggle('is-hidden', panelHidden)
}

function setPanelHidden(hidden) {
  panelHidden = hidden
  panel.hidden = hidden
  updatePanelToggle()
  if (hidden) panelToggle.focus()
}

function updateModeButtons() {
  nebulaButton.classList.toggle('active', mode === 'nebula')
  terrainButton.classList.toggle('active', mode === 'terrain')
  nebulaButton.setAttribute('aria-pressed', String(mode === 'nebula'))
  terrainButton.setAttribute('aria-pressed', String(mode === 'terrain'))
}

function renderLanguage() {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : language
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = translate(element.dataset.i18n)
  })
  languageSelect.setAttribute('aria-label', translate('languageLabel'))
  panel.setAttribute('aria-label', translate('controlsLabel'))
  canvas.setAttribute('aria-label', translate('canvasLabel'))
  modeSwitch.setAttribute('aria-label', translate('modeLabel'))
  analysisGroup.setAttribute('aria-label', translate('analysisLabel'))
  fileInput.setAttribute('aria-label', translate('fileLabel'))
  sensitivityInput.setAttribute('aria-label', translate('sensitivityLabel'))
  guideButton.setAttribute('aria-label', translate('guideButton'))
  guideButton.setAttribute('title', translate('guideButton'))
  guideClose.setAttribute('aria-label', translate('guideClose'))
  guideClose.setAttribute('title', translate('guideClose'))
  updateMicButton()
  updateDemoButton()
  updatePauseButton()
  updatePanelToggle()
  renderStatus()
}

function microphoneErrorKey(error) {
  if (['NotAllowedError', 'PermissionDeniedError', 'SecurityError'].includes(error?.name)) return 'micDenied'
  if (['NotFoundError', 'DevicesNotFoundError'].includes(error?.name)) return 'micMissing'
  if (['NotReadableError', 'TrackStartError'].includes(error?.name)) return 'micBusy'
  if (error?.name === 'MicrophoneUnavailableError') return 'micUnavailable'
  if (error?.name === 'UnsupportedAudioError') return 'audioUnavailable'
  return 'micFailed'
}

try {
  art = new CanvasArt(canvas)
} catch {
  setStatus('canvasUnavailable', true)
}

const audio = new AudioInput(
  value => {
    volumeElement.textContent = String(value).padStart(3, '0')
    levelFill.style.width = `${Math.round(value / 255 * 100)}%`
    art?.updateAudio({ volume: value })
  },
  () => {
    demoActive = false
    demoPending = false
    updateDemoButton()
    clearFilePlayback()
    setStatus(stopRecording() ? 'recordSaving' : 'ended')
  },
  ({ bass, mid, treble, dominantHz, isBeat }) => {
    latestAnalysis = { bass, mid, treble, dominantHz }
    bassElement.textContent = `${Math.round(bass * 100)}%`
    midElement.textContent = `${Math.round(mid * 100)}%`
    trebleElement.textContent = `${Math.round(treble * 100)}%`
    pitchElement.textContent = `${dominantHz} Hz`
    art?.updateAudio({ bass, mid, treble, dominantHz, isBeat })
  },
)
audio.setSensitivity(sensitivityInput.value)
sensitivityInput.addEventListener('input', () => {
  audio.setSensitivity(sensitivityInput.value)
  sensitivityValue.value = `${audio.sensitivity.toFixed(1)}x`
})

function selectMode(nextMode) {
  mode = nextMode
  art?.setMode(nextMode)
  updateModeButtons()
}

panelToggle.addEventListener('click', () => setPanelHidden(!panelHidden))
guideButton.addEventListener('click', () => guideDialog.showModal())
guideClose.addEventListener('click', () => guideDialog.close())
guideDialog.addEventListener('close', () => guideButton.focus())
window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
  if (guideDialog.open || recordDialog.open) return
  const target = event.target
  if (target?.isContentEditable || ['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(target?.tagName)) return
  event.preventDefault()
  setPanelHidden(!panelHidden)
})

captureButton.addEventListener('click', async () => {
  if (captureButton.disabled) return
  captureButton.disabled = true
  const previous = { key: statusKey, name: statusName, error: statusIsError }
  setStatus('capturing')
  try {
    await capturePoster(canvas, latestAnalysis)
    if (statusKey === 'capturing') {
      setStatus('posterSaved')
      setTimeout(() => {
        if (statusKey === 'posterSaved') setStatus(previous.key, previous.error, previous.name)
      }, 2800)
    }
  } catch {
    setStatus('posterFailed', true)
  } finally {
    captureButton.disabled = false
  }
})

nebulaButton.addEventListener('click', () => selectMode('nebula'))
terrainButton.addEventListener('click', () => selectMode('terrain'))
languageSelect.addEventListener('change', () => {
  language = languageSelect.value
  renderLanguage()
})

micButton.addEventListener('click', async () => {
  if (micActive || micPending) {
    sourceRequest += 1
    audio.stop()
    micActive = false
    micPending = false
    updateMicButton()
    setStatus('micStopped')
    return
  }

  const request = ++sourceRequest
  stopRecording()
  clearFilePlayback()
  demoActive = false
  demoPending = false
  updateDemoButton()
  micPending = true
  updateMicButton()
  setStatus('requesting')
  try {
    const started = await audio.startMicrophone()
    if (request !== sourceRequest) return
    if (started) {
      micActive = true
      setStatus('micReady')
    }
  } catch (error) {
    if (request !== sourceRequest) return
    micActive = false
    setStatus(microphoneErrorKey(error), true)
  } finally {
    if (request === sourceRequest) {
      micPending = false
      updateMicButton()
    }
  }
})

document.querySelector('#uploadButton').addEventListener('click', () => fileInput.click())
pauseButton.addEventListener('click', async () => {
  if (!fileActive || pauseButton.disabled) return
  if (!filePaused) {
    if (!audio.pausePlayback()) return
    filePaused = true
    updatePauseButton()
    if (activeRecording) {
      setStatus('recordSaving')
      try { stopRecording() } catch { setStatus('recordFailed', true) }
    } else {
      setStatus('paused', false, fileName)
    }
    return
  }

  const request = sourceRequest
  pauseButton.disabled = true
  try {
    const resumed = await audio.resumePlayback()
    if (request !== sourceRequest || !fileActive) return
    if (!resumed) return setStatus('resumeFailed', true)
    filePaused = false
    updatePauseButton()
    setStatus('playing', false, fileName)
  } catch {
    if (request === sourceRequest) setStatus('resumeFailed', true)
  } finally {
    pauseButton.disabled = false
  }
})
demoButton.addEventListener('click', async () => {
  if (demoActive || demoPending) {
    sourceRequest += 1
    audio.stop()
    demoActive = false
    demoPending = false
    updateDemoButton()
    setStatus('demoStopped')
    return
  }

  const request = ++sourceRequest
  stopRecording()
  clearFilePlayback()
  micActive = false
  micPending = false
  updateMicButton()
  demoPending = true
  updateDemoButton()
  setStatus('loading')
  try {
    const started = await audio.startDemo()
    if (request !== sourceRequest) return
    if (started) {
      demoActive = true
      setStatus('demoPlaying')
    }
  } catch (error) {
    if (request === sourceRequest) setStatus(error?.name === 'UnsupportedAudioError' ? 'audioUnavailable' : 'demoFailed', true)
  } finally {
    if (request === sourceRequest) {
      demoPending = false
      updateDemoButton()
    }
  }
})
fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0]
  fileInput.value = ''
  if (!file) return
  if (!/\.(mp3|mp4)$/i.test(file.name)) {
    setStatus('fileType', true)
    return
  }
  const shouldRecord = await askRecordSoundtrack()
  const request = ++sourceRequest
  stopRecording()
  clearFilePlayback()
  demoActive = false
  demoPending = false
  updateDemoButton()
  micActive = false
  micPending = false
  updateMicButton()
  setStatus('loading')
  let recordingUnavailable = false
  try {
    const beforePlay = shouldRecord ? stream => {
      try {
        const recording = new SoundtrackRecorder(canvas,
          () => { if (request === sourceRequest) setStatus(filePaused ? 'pausedSaved' : 'recordSaved') },
          () => { if (request === sourceRequest) setStatus('recordFailed', true) },
        )
        recording.start(stream, file.name)
        activeRecording = recording
      } catch {
        recordingUnavailable = true
      }
    } : undefined
    if (await audio.startFile(file, beforePlay) && request === sourceRequest) {
      fileActive = true
      filePaused = false
      fileName = file.name
      updatePauseButton()
      setStatus(recordingUnavailable ? 'recordUnavailable' : shouldRecord ? 'recording' : 'playing', recordingUnavailable, file.name)
    }
  } catch (error) {
    stopRecording()
    if (request === sourceRequest) setStatus(error?.name === 'UnsupportedAudioError' ? 'audioUnavailable' : 'fileFailed', true)
  }
})

window.addEventListener('pagehide', () => { stopRecording(); void audio.close().catch(() => {}) })
renderLanguage()
updateModeButtons()
