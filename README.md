# Sonic Canvas

A plain HTML, CSS and JavaScript Web Audio demo. Double-click `index.html` to open it in Chrome; no build or local server is needed. The page starts in English and also supports Chinese and Spanish. The full-screen Canvas has two switchable modes: Nebula Pulse (audio-reactive ring, orbiting particles, and beat bursts) and Wave Terrain (layered, perspective wave lines). A glass control panel shows input volume, bass/mid/treble percentages, and dominant frequency for microphone input or a local MP3/WAV file. Use **Capture Poster** to download a PNG of the current canvas with an audio-data watermark. Use the small top-right button or press Space outside form controls to hide or show the panel.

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
