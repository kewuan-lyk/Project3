# Sonic Canvas

**Live Demo:** [https://kewuan-lyk.github.io/Project3/](https://kewuan-lyk.github.io/Project3/)

Sonic Canvas is an interactive browser-based audio visualizer that turns live sound or music into generative art. I built it using plain HTML, CSS, JavaScript, the Web Audio API, and HTML5 Canvas 2D, so everything runs directly in the browser without needing a backend server.



# Features

-Supports live microphone input, local mp3/mp4 file uploads, and a demo track so visitors can test the visuals right away. If microphone permission is denied or unavailable, the page displays a clear error message.
- Uses FFT spectrum data to split audio into normalized Bass(20–250 Hz), Mid(250–2000 Hz), and Treble(2000+ Hz) bands, calculates the real-time dominant frequency in Hz, and triggers particle bursts when a heavy beat is detected.
- Switch between Nebula Pulse and Wave Terrain. Includes a Sensitivity slider, a menu to hide the UI panel, and support for English, Chinese, and Spanish.
- Button to capture poster which saves a PNG snapshot of the current frame with a data watermark including its data. Uploaded tracks also support recording and playing, which captures both the canvas animation and audio track into a downloadable video.



# How to Use

1. Open the website in a modern desktop browser.
2. Watch the user guide at the right top.
3. Click Play Demo Track for an preview, or choose Turn on microphone/Upload music to use your own audio.
4. Switch between Nebula Pulse and Wave Terrain, and adjust the Sensitivity slider to match your volume level.
5. Click Capture Poster anytime to download a still artwork, or press 'Space' to hide the control panel for a clean full-screen view.
6. Try different languages.



# What I'm Most Proud Of

My favorite part of this project is the visualization of audio, which is indeed my initial idea and motivation of building this project. The sound is both listenable and visible through this website. Watching the glowing pulse with every heavy bass beat in Nebula Pulse, or seeing layered waves ripple across the screen in Wave Terrain, makes listening to music feel different. Changing the sensetivity will also change the color, providing a completely different sense of music.



# Running Locally & Testing

Because browsers restrict microphone access on `file://` URLs, run a quick local static server from the project root:

```bash
git clone [https://github.com/kewuan-lyk/Project3.git](https://github.com/kewuan-lyk/Project3.git)
cd Project3
python3 -m http.server 8000
```

Then visit http://localhost:8000.

To run the automated unit tests (which verify the frequency math, beat detection, audio input handling, and recording logic):

```bash
npm ci
npm test
```


# AI Tools
I used OpenAI Codex and  as coding assistants during development to help structure the Web Audio API setup, refine the Canvas rendering math, and write Vitest test cases. Full prompt history is in prompt_log.md.



# P.S
Demo Track: The built-in demo audio is a 32-second excerpt of Ghosts & Heroes by Bobjt