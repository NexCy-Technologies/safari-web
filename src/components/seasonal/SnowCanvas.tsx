"use client"

import { useEffect, useRef } from "react"
import type { SeasonalIntensity } from "@/config/seasonal"

interface SnowCanvasProps {
  intensity?: SeasonalIntensity
}

interface Flake {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  opacity: number
  layer: 0 | 1 | 2 // 0 = far, 1 = mid, 2 = near
  phase: number
  driftFreq: number
  driftAmp: number
  crystalline: boolean
  angle: number
  rotSpeed: number
}

const INTENSITY_MULTIPLIER: Record<SeasonalIntensity, number> = {
  low: 0.55,
  medium: 1,
  high: 1.45,
}

function createSoftFlakeSprite(radius: number): HTMLCanvasElement {
  const size = Math.ceil(radius * 4)
  const sprite = document.createElement("canvas")
  sprite.width = size
  sprite.height = size
  const sctx = sprite.getContext("2d")
  if (!sctx) return sprite

  const cx = size / 2
  const cy = size / 2
  const grad = sctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.8)
  grad.addColorStop(0, "rgba(255, 255, 255, 1)")
  grad.addColorStop(0.45, "rgba(240, 250, 255, 0.75)")
  grad.addColorStop(1, "rgba(255, 255, 255, 0)")
  sctx.fillStyle = grad
  sctx.beginPath()
  sctx.arc(cx, cy, radius * 1.8, 0, Math.PI * 2)
  sctx.fill()
  return sprite
}

function createCrystalFlakeSprite(radius: number): HTMLCanvasElement {
  const size = Math.ceil(radius * 4.5)
  const sprite = document.createElement("canvas")
  sprite.width = size
  sprite.height = size
  const sctx = sprite.getContext("2d")
  if (!sctx) return sprite

  const cx = size / 2
  const cy = size / 2
  sctx.translate(cx, cy)
  sctx.strokeStyle = "rgba(255, 255, 255, 0.92)"
  sctx.lineWidth = Math.max(0.8, radius * 0.22)
  sctx.lineCap = "round"

  const arm = radius * 1.5
  for (let i = 0; i < 6; i++) {
    sctx.save()
    sctx.rotate((i * Math.PI) / 3)
    sctx.beginPath()
    sctx.moveTo(0, 0)
    sctx.lineTo(0, -arm)
    // Tiny side branches
    sctx.moveTo(0, -arm * 0.55)
    sctx.lineTo(-arm * 0.25, -arm * 0.75)
    sctx.moveTo(0, -arm * 0.55)
    sctx.lineTo(arm * 0.25, -arm * 0.75)
    sctx.stroke()
    sctx.restore()
  }
  return sprite
}

function computeTargetCount(
  width: number,
  height: number,
  intensity: SeasonalIntensity
): number {
  const area = width * height
  // ~1 flake per 18,000px^2 at medium intensity, clamped cleanly
  const base = Math.round((area / 18000) * INTENSITY_MULTIPLIER[intensity])
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4
  const hwFactor = cores <= 2 ? 0.55 : cores <= 4 ? 0.75 : 1
  return Math.max(18, Math.min(140, Math.round(base * hwFactor)))
}

function spawnFlake(width: number, height: number, randomY: boolean): Flake {
  const roll = Math.random()
  const layer: 0 | 1 | 2 = roll < 0.45 ? 0 : roll < 0.82 ? 1 : 2

  const radius =
    layer === 0
      ? 1.1 + Math.random() * 1.0
      : layer === 1
      ? 2.0 + Math.random() * 1.5
      : 3.4 + Math.random() * 2.0

  const vy =
    layer === 0
      ? 16 + Math.random() * 14
      : layer === 1
      ? 30 + Math.random() * 22
      : 48 + Math.random() * 28

  const opacity =
    layer === 0
      ? 0.25 + Math.random() * 0.2
      : layer === 1
      ? 0.45 + Math.random() * 0.25
      : 0.68 + Math.random() * 0.24

  const crystalline = layer === 2 && Math.random() < 0.28

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -radius * 3,
    vx: 0,
    vy,
    radius,
    opacity,
    layer,
    phase: Math.random() * Math.PI * 2,
    driftFreq: 0.5 + Math.random() * 0.9,
    driftAmp: layer === 0 ? 8 : layer === 1 ? 14 : 20,
    crystalline,
    angle: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.8,
  }
}

export default function SnowCanvas({ intensity = "medium" }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    let reducedMotion = motionQuery.matches

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resizeCanvas()

    // Pre-rendered sprites per layer for 60fps performance without per-frame shadowBlur
    const softSprites = [
      createSoftFlakeSprite(2.2),
      createSoftFlakeSprite(3.4),
      createSoftFlakeSprite(5.0),
    ]
    const crystalSprite = createCrystalFlakeSprite(5.2)

    let targetCount = computeTargetCount(width, height, intensity)
    if (reducedMotion) {
      targetCount = Math.min(targetCount, 40)
    }
    let flakes: Flake[] = Array.from({ length: targetCount }, () =>
      spawnFlake(width, height, true)
    )

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height)
      for (const f of flakes) {
        ctx.globalAlpha = f.opacity * 0.75
        const sprite = f.crystalline ? crystalSprite : softSprites[f.layer]
        const drawSize = f.radius * 3.6
        ctx.drawImage(
          sprite,
          f.x - drawSize / 2,
          f.y - drawSize / 2,
          drawSize,
          drawSize
        )
      }
      ctx.globalAlpha = 1
    }

    let rafId = 0
    let isVisible = document.visibilityState !== "hidden"
    let isInViewport = true
    let lastTime = performance.now()
    let elapsed = 0
    let pointerWindTarget = 0
    let pointerWind = 0

    // FPS monitor for auto-degrade
    let frameCount = 0
    let fpsWindowStart = performance.now()

    const renderFrame = (now: number) => {
      if (!isVisible || !isInViewport || reducedMotion) return

      const rawDt = (now - lastTime) / 1000
      lastTime = now
      const dt = Math.min(rawDt, 0.05)
      elapsed += dt

      // Auto-degrade particle count if FPS drops below ~45fps
      frameCount++
      const fpsElapsed = now - fpsWindowStart
      if (fpsElapsed >= 1500) {
        const fps = (frameCount * 1000) / fpsElapsed
        if (fps < 45 && flakes.length > 18) {
          const nextLen = Math.max(18, Math.floor(flakes.length * 0.72))
          flakes = flakes.slice(0, nextLen)
        }
        frameCount = 0
        fpsWindowStart = now
      }

      // Smoothly interpolate pointer wind and combine with gentle global breeze
      pointerWind += (pointerWindTarget - pointerWind) * Math.min(1, dt * 3)
      const globalWind =
        Math.sin(elapsed * 0.16) * 16 +
        Math.cos(elapsed * 0.07) * 8 +
        pointerWind

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        const layerWindScale = f.layer === 0 ? 0.45 : f.layer === 1 ? 0.75 : 1.05
        const sineDrift =
          Math.sin(elapsed * f.driftFreq + f.phase) * f.driftAmp

        f.x += (globalWind * layerWindScale + sineDrift) * dt
        f.y += f.vy * dt
        if (f.crystalline) {
          f.angle += f.rotSpeed * dt
        }

        // Wrap around edges
        if (f.y > height + f.radius * 4) {
          flakes[i] = spawnFlake(width, height, false)
          continue
        }
        if (f.x > width + 20) f.x = -20
        else if (f.x < -20) f.x = width + 20

        ctx.globalAlpha = f.opacity
        const drawSize = f.radius * 3.6
        if (f.crystalline) {
          ctx.save()
          ctx.translate(f.x, f.y)
          ctx.rotate(f.angle)
          ctx.drawImage(
            crystalSprite,
            -drawSize / 2,
            -drawSize / 2,
            drawSize,
            drawSize
          )
          ctx.restore()
        } else {
          ctx.drawImage(
            softSprites[f.layer],
            f.x - drawSize / 2,
            f.y - drawSize / 2,
            drawSize,
            drawSize
          )
        }
      }
      ctx.globalAlpha = 1

      rafId = window.requestAnimationFrame(renderFrame)
    }

    const startLoop = () => {
      if (reducedMotion) {
        drawStaticFrame()
        return
      }
      if (!rafId && isVisible && isInViewport) {
        lastTime = performance.now()
        fpsWindowStart = lastTime
        frameCount = 0
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const handleVisibilityChange = () => {
      isVisible = document.visibilityState !== "hidden"
      if (isVisible) startLoop()
      else stopLoop()
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || width === 0) return
      const normalized = (e.clientX / width - 0.5) * 2 // -1 to 1
      pointerWindTarget = normalized * 22
    }

    let resizeTimer: ReturnType<typeof setTimeout> | undefined
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        resizeCanvas()
        const newTarget = reducedMotion
          ? Math.min(40, computeTargetCount(width, height, intensity))
          : computeTargetCount(width, height, intensity)
        if (newTarget > flakes.length) {
          const extra = Array.from(
            { length: newTarget - flakes.length },
            () => spawnFlake(width, height, true)
          )
          flakes = flakes.concat(extra)
        } else if (newTarget < flakes.length) {
          flakes = flakes.slice(0, newTarget)
        }
        if (reducedMotion) drawStaticFrame()
      }, 150)
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches
      if (reducedMotion) {
        stopLoop()
        drawStaticFrame()
      } else {
        startLoop()
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true
        if (isInViewport) startLoop()
        else stopLoop()
      },
      { threshold: 0.01 }
    )
    observer.observe(canvas)

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("resize", handleResize, { passive: true })
    motionQuery.addEventListener("change", handleMotionChange)

    startLoop()

    return () => {
      stopLoop()
      if (resizeTimer) clearTimeout(resizeTimer)
      observer.disconnect()
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("resize", handleResize)
      motionQuery.removeEventListener("change", handleMotionChange)
    }
  }, [intensity])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none select-none"
    />
  )
}
