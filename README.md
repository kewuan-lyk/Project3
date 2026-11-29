# Sonic Canvas

A plain HTML, CSS and JavaScript Web Audio demo. Double-click `index.html` to open it in Chrome; no build or local server is needed. The page starts in English and also supports Chinese and Spanish. The full-screen Canvas has two switchable modes: Nebula Pulse (audio-reactive ring, orbiting particles, and beat bursts) and Wave Terrain (layered, perspective wave lines). A glass control panel shows input volume, bass/mid/treble percentages, and dominant frequency for microphone input, a local MP3/WAV file, or the bundled 32-second demo. The **Sensitivity** slider amplifies the displayed volume and frequency-band energy from 0.5x to 2.5x. Use **Capture Poster** to download a PNG of the current canvas with an audio-data watermark. Use the small top-right button or press Space outside form controls to hide or show the panel.

The bundled `demo.m4a` is a 32-second excerpt from [Ghosts & Heroes by Bobjt](https://opengameart.org/content/ghosts-heroes), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). It is encoded as AAC/M4A to keep the download small and plays directly in Chrome without uploading a file. See [DEMO_AUDIO_LICENSE.md](DEMO_AUDIO_LICENSE.md) for source and edit details.

When you upload an MP3 or WAV file, the page asks whether to record the full soundtrack. Choose **Record & play** to capture the Canvas animation and the uploaded audio into a video; recording stops automatically when the song ends and downloads as WebM (or MP4 when supported by the browser). Choose **Play only** for normal playback. The recording is made locally in the browser with `canvas.captureStream()`, Web Audio, and `MediaRecorder`; no screen sharing permission is needed. A long song can produce a large video file.

`audioMath.js` works as a browser script or a Node import:

```html
<script src="./audioMath.js"></script>
<script>
  const { extractFrequencyBands, estimateDominantFrequency, detectBeat } = SonicCanvasMath
</script>
```

```js
import { extractFrequencyBands, estimateDominantFrequency, detectBeat } from './audioMath.js'
```

If your browser does not offer microphone access for a local file, serve the folder on localhost instead:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. Run the tests with:

```bash
npm ci
npm test
```
