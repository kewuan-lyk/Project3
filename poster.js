(function (root) {
  'use strict'

  const clamp01 = value => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0))
  const pad = value => String(value).padStart(2, '0')

  function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
  }

  function timestamp(date) {
    return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}  ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  }

  function drawWatermark(ctx, width, height, analysis, date) {
    const unit = Math.min(1.6, Math.max(1, width / 1600))
    const margin = 28 * unit
    const cardWidth = Math.min(520 * unit, width - margin * 2)
    const cardHeight = 220 * unit
    const x = width - margin - cardWidth
    const y = height - margin - cardHeight
    const inset = 25 * unit
    const right = x + cardWidth - inset
    const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

    ctx.save()
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
    ctx.shadowBlur = 30 * unit
    roundedRect(ctx, x, y, cardWidth, cardHeight, 16 * unit)
    ctx.fillStyle = 'rgba(7, 11, 23, 0.83)'
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.strokeStyle = 'rgba(160, 228, 241, 0.34)'
    ctx.lineWidth = unit
    ctx.stroke()

    const accent = ctx.createLinearGradient(x + inset, y, right, y)
    accent.addColorStop(0, '#80f4ed')
    accent.addColorStop(0.55, '#ab8eff')
    accent.addColorStop(1, '#ff82c8')
    ctx.fillStyle = accent
    ctx.fillRect(x + inset, y + 19 * unit, 76 * unit, 2 * unit)

    ctx.textAlign = 'left'
    ctx.fillStyle = '#f1f8ff'
    ctx.font = `700 ${19 * unit}px ${mono}`
    ctx.fillText('SONIC CANVAS', x + inset, y + 51 * unit)
    ctx.fillStyle = '#b8cadb'
    ctx.font = `${13 * unit}px ${mono}`
    const hz = Math.max(0, Math.round(Number(analysis.dominantHz) || 0))
    ctx.fillText(`Dominant Freq: ${hz} Hz`, x + inset, y + 78 * unit)

    const barX = x + 98 * unit
    const barWidth = Math.max(20, cardWidth - 166 * unit)
    const rows = [
      ['BASS', analysis.bass, '#7df1ea'],
      ['MID', analysis.mid, '#ab8eff'],
      ['TREBLE', analysis.treble, '#ff82c8'],
    ]
    rows.forEach(([label, energy, color], index) => {
      const rowY = y + (111 + index * 25) * unit
      const amount = clamp01(energy)
      ctx.font = `700 ${11 * unit}px ${mono}`
      ctx.fillStyle = '#aebfd2'
      ctx.fillText(label, x + inset, rowY + 5 * unit)
      ctx.fillStyle = 'rgba(190, 216, 236, 0.16)'
      ctx.fillRect(barX, rowY - 3 * unit, barWidth, 6 * unit)
      ctx.fillStyle = color
      ctx.fillRect(barX, rowY - 3 * unit, barWidth * amount, 6 * unit)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#e6f4ff'
      ctx.fillText(`${Math.round(amount * 100)}%`, right, rowY + 5 * unit)
      ctx.textAlign = 'left'
    })

    ctx.strokeStyle = 'rgba(190, 216, 236, 0.17)'
    ctx.beginPath()
    ctx.moveTo(x + inset, y + 190 * unit)
    ctx.lineTo(right, y + 190 * unit)
    ctx.stroke()
    ctx.font = `${10 * unit}px ${mono}`
    ctx.fillStyle = '#91a7bd'
    ctx.fillText(timestamp(date), x + inset, y + 208 * unit)
    ctx.restore()
  }

  /** Copy the current frame, add a data watermark, and download a PNG. */
  async function capturePoster(sourceCanvas, analysis) {
    if (!sourceCanvas?.width || !sourceCanvas?.height) throw new Error('Canvas is empty')
    const longest = Math.max(sourceCanvas.width, sourceCanvas.height)
    const scale = Math.min(4096 / longest, Math.max(1, 2400 / longest))
    const poster = document.createElement('canvas')
    poster.width = Math.round(sourceCanvas.width * scale)
    poster.height = Math.round(sourceCanvas.height * scale)
    const ctx = poster.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D is unavailable')
    ctx.drawImage(sourceCanvas, 0, 0, poster.width, poster.height)
    const capturedAt = new Date()
    drawWatermark(ctx, poster.width, poster.height, analysis, capturedAt)

    const blob = await new Promise(resolve => poster.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('PNG export failed')
    const url = URL.createObjectURL(blob)
    const filename = `sonic-canvas-${capturedAt.getFullYear()}${pad(capturedAt.getMonth() + 1)}${pad(capturedAt.getDate())}-${pad(capturedAt.getHours())}${pad(capturedAt.getMinutes())}${pad(capturedAt.getSeconds())}.png`
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    return filename
  }

  root.SonicCanvasPoster = Object.freeze({ capturePoster })
})(globalThis)
