# Sonic Canvas

A plain HTML, CSS and JavaScript Web Audio demo. Double-click `index.html` to open it in Chrome; no build or local server is needed. The page starts in English and also supports Chinese and Spanish. It displays average volume, bass/mid/treble percentages, and dominant frequency for microphone input or a local MP3/WAV file.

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
