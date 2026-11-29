(function (root) {
  'use strict'

  const TAU = Math.PI * 2
  const clamp01 = value => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0))

  class CanvasArt {
    constructor(canvas) {
      this.canvas = canvas
      this.ctx = canvas.getContext('2d', { alpha: false })
      if (!this.ctx) throw new Error('Canvas 2D is unavailable')
      this.mode = 'nebula'
      this.audio = { volume: 0, bass: 0, mid: 0, treble: 0, dominantHz: 0, isBeat: false }
      this.smoothed = { volume: 0, bass: 0, mid: 0, treble: 0 }
      this.lastBeat = false
      this.bursts = []
      this.time = 0
      this.lastFrame = performance.now()
      this.particles = Array.from({ length: 280 }, (_, index) => ({
        angle: Math.random() * TAU,
        orbit: 0.17 + Math.pow(Math.random(), 0.8) * 0.5,
        speed: (Math.random() * 0.75 + 0.35) * (index % 2 ? 1 : -1),
        size: 0.7 + Math.random() * 1.8,
        phase: Math.random() * TAU,
        opacity: 0.25 + Math.random() * 0.7,
      }))
      this.resize = this.resize.bind(this)
      this.frame = this.frame.bind(this)
      window.addEventListener('resize', this.resize)
      this.resize()
      this.frameId = requestAnimationFrame(this.frame)
    }

    resize() {
      this.width = Math.max(1, window.innerWidth)
      this.height = Math.max(1, window.innerHeight)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      this.canvas.width = Math.round(this.width * dpr)
      this.canvas.height = Math.round(this.height * dpr)
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      this.ctx.fillStyle = '#080a12'
      this.ctx.fillRect(0, 0, this.width, this.height)
      this.bursts = []
    }

    setMode(mode) {
      if (mode !== 'nebula' && mode !== 'terrain') return
      this.mode = mode
      this.ctx.fillStyle = '#080a12'
      this.ctx.fillRect(0, 0, this.width, this.height)
      this.bursts = []
    }

    updateAudio(data) {
      this.audio = { ...this.audio, ...data }
      if (data.isBeat && !this.lastBeat && this.mode === 'nebula') this.spawnBurst()
      this.lastBeat = Boolean(data.isBeat)
    }

    spawnBurst() {
      const count = 72
      for (let index = 0; index < count; index += 1) {
        const angle = TAU * index / count + (Math.random() - 0.5) * 0.08
        const speed = 2.5 + Math.random() * 3.5
        this.bursts.push({
          x: this.width / 2,
          y: this.height / 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          hue: 180 + this.audio.treble * 140 + Math.random() * 28,
        })
      }
    }

    frame(now) {
      const step = Math.min(2.5, Math.max(0.25, (now - this.lastFrame) / 16.67))
      this.lastFrame = now
      this.time += step / 60
      for (const key of ['volume', 'bass', 'mid', 'treble']) {
        this.smoothed[key] += (this.audio[key] - this.smoothed[key]) * Math.min(1, 0.1 * step)
      }

      const ctx = this.ctx
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(8, 10, 18, 0.18)'
      ctx.fillRect(0, 0, this.width, this.height)
      if (this.mode === 'nebula') this.drawNebula(step)
      else this.drawTerrain()
      ctx.globalCompositeOperation = 'source-over'
      this.frameId = requestAnimationFrame(this.frame)
    }

    drawNebula(step) {
      const ctx = this.ctx
      const cx = this.width / 2
      const cy = this.height / 2
      const shortSide = Math.min(this.width, this.height)
      const { bass, mid, treble, volume } = this.smoothed
      const hue = 182 + treble * 142
      const radius = Math.max(58, shortSide * 0.105) + bass * shortSide * 0.19 + volume / 255 * 28

      // A soft core glow and thin orbit guides give the particles depth.
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 3)
      glow.addColorStop(0, `hsla(${hue}, 100%, 67%, 0.17)`)
      glow.addColorStop(0.45, `hsla(${hue + 38}, 100%, 58%, 0.045)`)
      glow.addColorStop(1, 'rgba(8, 10, 18, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(cx - radius * 3, cy - radius * 3, radius * 6, radius * 6)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let orbit = 1; orbit <= 3; orbit += 1) {
        ctx.beginPath()
        ctx.ellipse(cx, cy, shortSide * (0.17 + orbit * 0.09), shortSide * (0.12 + orbit * 0.06), -0.25, 0, TAU)
        ctx.strokeStyle = `hsla(${hue + orbit * 14}, 100%, 72%, 0.055)`
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // The ring's outline ripples with the audio while bass controls its size.
      for (let layer = 0; layer < 3; layer += 1) {
        ctx.beginPath()
        for (let index = 0; index <= 180; index += 1) {
          const angle = index / 180 * TAU
          const ripple = Math.sin(angle * 8 - this.time * 2.2) * (3 + mid * 13)
            + Math.sin(angle * 21 + this.time * 3.5) * (1.5 + treble * 8)
          const r = radius + layer * 11 + ripple
          const x = cx + Math.cos(angle) * r
          const y = cy + Math.sin(angle) * r
          if (index === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.strokeStyle = `hsla(${hue + layer * 22}, 100%, ${72 - layer * 6}%, ${0.8 - layer * 0.22})`
        ctx.lineWidth = layer === 0 ? 2.4 : 1.4
        ctx.shadowColor = `hsl(${hue}, 100%, 65%)`
        ctx.shadowBlur = layer === 0 ? 24 : 9
        ctx.stroke()
      }
      ctx.shadowBlur = 0

      // Orbiting dust speeds up as the mid frequencies grow.
      for (const particle of this.particles) {
        particle.angle += particle.speed * (0.0017 + mid * 0.009) * step
        const orbit = particle.orbit * shortSide
        const wobble = Math.sin(this.time * 0.9 + particle.phase) * 7
        const x = cx + Math.cos(particle.angle) * (orbit + wobble) * 1.18
        const y = cy + Math.sin(particle.angle) * (orbit + wobble) * 0.72
        const twinkle = 0.6 + Math.sin(this.time * 2.4 + particle.phase) * 0.28
        ctx.fillStyle = `hsla(${hue + particle.phase * 12}, 100%, 74%, ${particle.opacity * twinkle})`
        ctx.beginPath()
        ctx.arc(x, y, particle.size * (0.75 + treble * 0.5), 0, TAU)
        ctx.fill()
      }

      // A beat releases an accelerating outward circle of sparks.
      this.bursts = this.bursts.filter(spark => spark.life > 0)
      for (const spark of this.bursts) {
        const previousX = spark.x
        const previousY = spark.y
        spark.x += spark.vx * step
        spark.y += spark.vy * step
        spark.vx *= 1 + 0.02 * step
        spark.vy *= 1 + 0.02 * step
        spark.life -= 0.018 * step
        ctx.beginPath()
        ctx.moveTo(previousX, previousY)
        ctx.lineTo(spark.x, spark.y)
        ctx.strokeStyle = `hsla(${spark.hue}, 100%, 72%, ${Math.max(0, spark.life)})`
        ctx.lineWidth = 1.7 * Math.max(0.25, spark.life)
        ctx.stroke()
      }
      ctx.restore()
    }

    drawTerrain() {
      const ctx = this.ctx
      const { bass, mid, treble, volume } = this.smoothed
      const cx = this.width / 2
      const horizon = this.height * 0.27
      const layers = 30
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'

      const glow = ctx.createRadialGradient(cx, horizon, 0, cx, horizon, this.width * 0.56)
      glow.addColorStop(0, `hsla(${190 + treble * 90}, 100%, 58%, 0.1)`)
      glow.addColorStop(1, 'rgba(8, 10, 18, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, this.width, this.height)

      // Narrow distant ridges and wider foreground ridges create perspective.
      for (let layer = 0; layer < layers; layer += 1) {
        const depth = (layer + 1) / layers
        const span = this.width * (0.3 + depth * 0.82)
        const left = cx - span / 2
        const baseY = horizon + Math.pow(depth, 1.55) * this.height * 0.69
        const amplitude = (7 + depth * 38) * (0.55 + bass * 2.6 + mid * 1.4 + volume / 255 * 0.8)
        const samples = Math.max(70, Math.round(span / 9))
        ctx.beginPath()
        for (let index = 0; index <= samples; index += 1) {
          const x = left + span * index / samples
          const u = index / samples * 2 - 1
          const envelope = Math.pow(Math.max(0, 1 - Math.abs(u) * 0.98), 1.1)
          const wave = Math.sin(u * 16 + this.time * 1.6 - depth * 5) * amplitude
            + Math.sin(u * 39 - this.time * 2.5 + depth * 8) * amplitude * (0.18 + treble * 0.28)
          const y = baseY + wave * envelope
          if (index === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        const hue = 186 + treble * 118 + depth * 34
        ctx.strokeStyle = `hsla(${hue}, 100%, ${58 + depth * 19}%, ${0.15 + depth * 0.56})`
        ctx.lineWidth = 0.7 + depth * 1.8
        ctx.shadowColor = `hsl(${hue}, 100%, 65%)`
        ctx.shadowBlur = depth > 0.7 ? 12 : 0
        ctx.stroke()
      }
      ctx.restore()
    }

    destroy() {
      cancelAnimationFrame(this.frameId)
      window.removeEventListener('resize', this.resize)
    }
  }

  root.SonicCanvasVisuals = Object.freeze({ CanvasArt })
})(globalThis)
