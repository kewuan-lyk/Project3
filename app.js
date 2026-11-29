const { AudioInput } = globalThis.SonicCanvasAudio

const translations = {
  en: {
    eyebrow: 'Live audio experiment',
    languageLabel: 'Language',
    tagline: 'Make sound your first brushstroke.',
    volume: 'Average volume · 0–255',
    micButton: 'Turn on microphone',
    micOffButton: 'Turn off microphone',
    micStopped: 'Microphone is off.',
    analysisLabel: 'Frequency analysis',
    bassLabel: 'Bass',
    midLabel: 'Mid',
    trebleLabel: 'Treble',
    pitchLabel: 'Dominant frequency',
    uploadButton: 'Upload music file',
    fileLabel: 'Choose an MP3 or WAV file',
    ready: 'Choose an audio source and watch the number move.',
    requesting: 'Requesting microphone access…',
    micReady: 'Microphone is on. Try speaking or clapping.',
    loading: 'Loading your music…',
    playing: 'Playing: {name}',
    ended: 'Playback ended. Choose another audio source.',
    micDenied: 'Microphone access was denied. Allow it in your browser settings and try again.',
    micMissing: 'No microphone was found. Connect one and try again.',
    micBusy: 'The microphone could not be started. Check whether another app is using it.',
    micUnavailable: 'Microphone access is unavailable here. Open this page on localhost or HTTPS.',
    audioUnavailable: 'Your browser does not support Web Audio. Try a current browser.',
    micFailed: 'Could not start the microphone. Please check your device and try again.',
    fileType: 'Please choose an MP3 or WAV music file.',
    fileFailed: 'Could not play this file. Try another MP3 or WAV file.',
  },
  zh: {
    eyebrow: '实时声音实验',
    languageLabel: '语言',
    tagline: '让声音成为画布上的第一笔。',
    volume: '平均音量 · 0–255',
    micButton: '开启麦克风',
    micOffButton: '关闭麦克风',
    micStopped: '麦克风已关闭。',
    analysisLabel: '频率分析',
    bassLabel: '低音',
    midLabel: '中音',
    trebleLabel: '高音',
    pitchLabel: '主频率',
    uploadButton: '上传音乐文件',
    fileLabel: '选择 MP3 或 WAV 文件',
    ready: '选择声音来源，看看数字如何跳动。',
    requesting: '正在请求麦克风权限…',
    micReady: '麦克风已开启，试着说话或拍手。',
    loading: '正在载入音乐…',
    playing: '正在播放：{name}',
    ended: '播放结束，可以继续选择声音来源。',
    micDenied: '麦克风权限被拒绝。请在浏览器设置中允许访问后重试。',
    micMissing: '没有找到麦克风。请连接麦克风后重试。',
    micBusy: '无法启动麦克风。请检查是否被其他应用占用。',
    micUnavailable: '这里无法使用麦克风。请通过 localhost 或 HTTPS 打开网页。',
    audioUnavailable: '浏览器不支持 Web Audio。请使用较新的浏览器。',
    micFailed: '无法开启麦克风，请检查设备后重试。',
    fileType: '请选择 MP3 或 WAV 音乐文件。',
    fileFailed: '无法播放这个文件，请换一个 MP3 或 WAV 文件试试。',
  },
  es: {
    eyebrow: 'Experimento de audio en vivo',
    languageLabel: 'Idioma',
    tagline: 'Haz del sonido tu primera pincelada.',
    volume: 'Volumen medio · 0–255',
    micButton: 'Activar micrófono',
    micOffButton: 'Desactivar micrófono',
    micStopped: 'El micrófono está apagado.',
    analysisLabel: 'Análisis de frecuencias',
    bassLabel: 'Graves',
    midLabel: 'Medios',
    trebleLabel: 'Agudos',
    pitchLabel: 'Frecuencia dominante',
    uploadButton: 'Subir archivo de música',
    fileLabel: 'Elegir un archivo MP3 o WAV',
    ready: 'Elige una fuente de audio y observa cómo cambia el número.',
    requesting: 'Solicitando acceso al micrófono…',
    micReady: 'El micrófono está activo. Habla o da una palmada.',
    loading: 'Cargando tu música…',
    playing: 'Reproduciendo: {name}',
    ended: 'Terminó la reproducción. Elige otra fuente de audio.',
    micDenied: 'Se denegó el acceso al micrófono. Permítelo en el navegador e inténtalo de nuevo.',
    micMissing: 'No se encontró ningún micrófono. Conecta uno e inténtalo de nuevo.',
    micBusy: 'No se pudo iniciar el micrófono. Comprueba si otra aplicación lo está usando.',
    micUnavailable: 'El micrófono no está disponible aquí. Abre la página en localhost o HTTPS.',
    audioUnavailable: 'Tu navegador no admite Web Audio. Prueba con un navegador actualizado.',
    micFailed: 'No se pudo iniciar el micrófono. Revisa el dispositivo e inténtalo de nuevo.',
    fileType: 'Elige un archivo de música MP3 o WAV.',
    fileFailed: 'No se pudo reproducir el archivo. Prueba con otro MP3 o WAV.',
  },
}

const languageSelect = document.querySelector('#language')
const statusElement = document.querySelector('#status')
const volumeElement = document.querySelector('#volume')
const meterElement = document.querySelector('#meter')
const fileInput = document.querySelector('#fileInput')
const micButton = document.querySelector('#micButton')
const analysisGroup = document.querySelector('#analysis')
const bassElement = document.querySelector('#bass')
const midElement = document.querySelector('#mid')
const trebleElement = document.querySelector('#treble')
const pitchElement = document.querySelector('#pitch')
let micActive = false
let micPending = false
let language = 'en'
let statusKey = 'ready'
let statusName = ''
let statusIsError = false

function translate(key, name = '') {
  return translations[language][key].replace('{name}', name)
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

function updateMicButton() {
  micButton.textContent = translate(micActive || micPending ? 'micOffButton' : 'micButton')
  micButton.setAttribute('aria-pressed', String(micActive || micPending))
}

function renderLanguage() {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : language
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = translate(element.dataset.i18n)
  })
  fileInput.setAttribute('aria-label', translate('fileLabel'))
  meterElement.setAttribute('aria-label', translate('volume'))
  languageSelect.setAttribute('aria-label', translate('languageLabel'))
  analysisGroup.setAttribute('aria-label', translate('analysisLabel'))
  updateMicButton()
  renderStatus()
}

function microphoneErrorKey(error) {
  if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError' || error?.name === 'SecurityError') return 'micDenied'
  if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') return 'micMissing'
  if (error?.name === 'NotReadableError' || error?.name === 'TrackStartError') return 'micBusy'
  if (error?.name === 'MicrophoneUnavailableError') return 'micUnavailable'
  if (error?.name === 'UnsupportedAudioError') return 'audioUnavailable'
  return 'micFailed'
}

const audio = new AudioInput(
  value => {
    volumeElement.textContent = String(value).padStart(3, '0')
    meterElement.style.setProperty('--pulse', String(1 + value / 1200))
  },
  () => setStatus('ended'),
  ({ bass, mid, treble, dominantFrequency }) => {
    bassElement.textContent = `${Math.round(bass * 100)}%`
    midElement.textContent = `${Math.round(mid * 100)}%`
    trebleElement.textContent = `${Math.round(treble * 100)}%`
    pitchElement.textContent = `${dominantFrequency} Hz`
  },
)

languageSelect.addEventListener('change', () => {
  language = languageSelect.value
  renderLanguage()
})

micButton.addEventListener('click', async () => {
  if (micActive || micPending) {
    audio.stop()
    micActive = false
    micPending = false
    updateMicButton()
    setStatus('micStopped')
    return
  }

  micPending = true
  updateMicButton()
  setStatus('requesting')
  try {
    if (await audio.startMicrophone()) {
      micActive = true
      setStatus('micReady')
    }
  } catch (error) {
    micActive = false
    setStatus(microphoneErrorKey(error), true)
  } finally {
    micPending = false
    updateMicButton()
  }
})

document.querySelector('#uploadButton').addEventListener('click', () => fileInput.click())
fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0]
  fileInput.value = ''
  if (!file) return
  if (!/\.(mp3|wav)$/i.test(file.name)) {
    setStatus('fileType', true)
    return
  }
  micActive = false
  micPending = false
  updateMicButton()
  setStatus('loading')
  try {
    if (await audio.startFile(file)) setStatus('playing', false, file.name)
  } catch (error) {
    setStatus(error?.name === 'UnsupportedAudioError' ? 'audioUnavailable' : 'fileFailed', true)
  }
})

window.addEventListener('pagehide', () => { void audio.close().catch(() => {}) })
renderLanguage()
