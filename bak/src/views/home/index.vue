<!-- ./src/views/home/index.vue -->
<template>
  <div class="app-viewport">
    <VectorHeader 
      :active-color="activeColor" 
      :disabled-undo="shapes.length === 0" 
      @undo="handleUndo" 
      @clear="handleClear" 
    />

    <ToolBar v-model="activeTool" />

    <main class="canvas-wrapper" ref="wrapperRef">
      <svg 
        class="vector-svg"
        @touchstart.prevent="handleTouchStart"
        @touchmove.prevent="handleTouchMove"
        @touchend.prevent="handleTouchEnd"
      >
        <g v-for="(shape, index) in shapes" :key="index">
          <path
            v-if="shape.type === 'brush'"
            :d="renderPathData(shape.points)"
            :stroke="shape.color"
            :stroke-width="shape.width"
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
            :class="{ 'shape-selected': activeTool === 'select' && selectedIndex === index }"
          />
          <rect
            v-else-if="shape.type === 'rect'"
            :x="shape.x" :y="shape.y" :width="shape.w" :height="shape.h"
            :stroke="shape.color" :stroke-width="shape.width" fill="none"
            :class="{ 'shape-selected': activeTool === 'select' && selectedIndex === index }"
          />
          <ellipse
            v-else-if="shape.type === 'ellipse'"
            :cx="shape.cx" :cy="shape.cy" :rx="shape.rx" :ry="shape.ry"
            :stroke="shape.color" :stroke-width="shape.width" fill="none"
            :class="{ 'shape-selected': activeTool === 'select' && selectedIndex === index }"
          />
        </g>
        
        <g v-if="isInteracting">
          <path
            v-if="activeTool === 'brush' && currentPoints.length > 0"
            :d="renderPathData(currentPoints)" :stroke="activeColor" :stroke-width="strokeWidth"
            fill="none" stroke-linecap="round" stroke-linejoin="round"
          />
          <rect
            v-else-if="activeTool === 'rect' && liveShape"
            :x="liveShape.x" :y="liveShape.y" :width="liveShape.w" :height="liveShape.h"
            :stroke="liveShape.color" :stroke-width="liveShape.width" fill="none"
          />
          <ellipse
            v-else-if="activeTool === 'ellipse' && liveShape"
            :cx="liveShape.cx" :cy="liveShape.cy" :rx="liveShape.rx" :ry="liveShape.ry"
            :stroke="liveShape.color" :stroke-width="liveShape.width" fill="none"
          />
        </g>
      </svg>
    </main>

    <VectorFooter 
      v-model:size="strokeWidth" 
      v-model:color="activeColor" 
      :active-color="activeColor" 
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { saveCanvasState, loadCanvasState, clearStorageState } from '../../lib/storage.js'
import VectorHeader from '../../components/VectorHeader.vue'
import ToolBar from '../../components/ToolBar.vue'
import VectorFooter from '../../components/VectorFooter.vue'

const wrapperRef = ref(null)
const shapes = ref([])
const activeTool = ref('brush')
const strokeWidth = ref(6)
const activeColor = ref('#3b82f6')

const isInteracting = ref(false)
const startX = ref(0)
const startY = ref(0)
const currentPoints = ref([])
const liveShape = ref(null)
const selectedIndex = ref(null)

const getTouchPos = (event) => {
  if (!wrapperRef.value) return { x: 0, y: 0 }
  const touch = event.touches[0]
  const rect = wrapperRef.value.getBoundingClientRect()
  return { x: Math.round(touch.clientX - rect.left), y: Math.round(touch.clientY - rect.top) }
}

onMounted(() => { shapes.value = loadCanvasState() })

const handleTouchStart = (event) => {
  isInteracting.value = true
  const { x, y } = getTouchPos(event)
  startX.value = x
  startY.value = y

  if (activeTool.value === 'select') {
    let found = -1
    for (let i = shapes.value.length - 1; i >= 0; i--) {
      const s = shapes.value[i]
      if (s.type === 'rect' && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) { found = i; break; }
      if (s.type === 'ellipse' && Math.pow(x - s.cx, 2) / Math.pow(s.rx, 2) + Math.pow(y - s.cy, 2) / Math.pow(s.ry, 2) <= 1) { found = i; break; }
      if (s.type === 'brush' && s.points.some(p => Math.abs(p.x - x) < 15 && Math.abs(p.y - y) < 15)) { found = i; break; }
    }
    selectedIndex.value = found
    return
  }

  if (activeTool.value === 'brush') currentPoints.value = [{ x, y }]
}

const handleTouchMove = (event) => {
  if (!isInteracting.value) return
  const { x, y } = getTouchPos(event)

  if (activeTool.value === 'select' && selectedIndex.value !== null && selectedIndex.value >= 0) {
    const shape = shapes.value[selectedIndex.value]
    const dx = x - startX.value
    const dy = y - startY.value
    
    if (shape.type === 'rect') { shape.x += dx; shape.y += dy; }
    else if (shape.type === 'ellipse') { shape.cx += dx; shape.cy += dy; }
    else if (shape.type === 'brush') { shape.points = shape.points.map(p => ({ x: p.x + dx, y: p.y + dy })) }
    startX.value = x
    startY.value = y
    return
  }

  if (activeTool.value === 'brush') { currentPoints.value.push({ x, y }); return; }

  const width = x - startX.value
  const height = y - startY.value

  if (activeTool.value === 'rect') {
    liveShape.value = { type: 'rect', x: width < 0 ? x : startX.value, y: height < 0 ? y : startY.value, w: Math.abs(width), h: Math.abs(height), color: activeColor.value, width: strokeWidth.value }
  } else if (activeTool.value === 'ellipse') {
    liveShape.value = { type: 'ellipse', cx: startX.value + width / 2, cy: startY.value + height / 2, rx: Math.abs(width / 2), ry: Math.abs(height / 2), color: activeColor.value, width: strokeWidth.value }
  }
}

const handleTouchEnd = () => {
  isInteracting.value = false
  if (activeTool.value === 'select') { saveCanvasState(shapes.value); return; }

  if (activeTool.value === 'brush' && currentPoints.value.length > 0) {
    shapes.value.push({ type: 'brush', points: [...currentPoints.value], color: activeColor.value, width: strokeWidth.value })
    currentPoints.value = []
  } else if (liveShape.value) {
    shapes.value.push(liveShape.value)
    liveShape.value = null
  }
  saveCanvasState(shapes.value)
}

const renderPathData = (points) => {
  if (!points || points.length === 0) return ''
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i++) d += ` L ${points[i].x} ${points[i].y}`
  return d
}

const handleClear = () => {
  shapes.value = []
  currentPoints.value = []
  liveShape.value = null
  selectedIndex.value = null
  clearStorageState()
}

const handleUndo = () => {
  shapes.value.pop()
  selectedIndex.value = null
  saveCanvasState(shapes.value)
}
</script>

<style scoped>
.app-viewport {
  position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
  display: flex; flex-direction: column; background-color: #09090b; color: #f4f4f5; overflow: hidden;
}
@supports (-webkit-touch-callout: none) { .app-viewport { height: -webkit-fill-available; } }
.app-viewport * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.canvas-wrapper { flex: 1; position: relative; background-color: #0c0c0e; width: 100%; }
.vector-svg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: block; touch-action: none; }
.shape-selected { stroke-dasharray: 6 4; animation: svgBorderGlow 0.4s infinite linear; filter: drop-shadow(0 0 4px #3b82f6); }
@keyframes svgBorderGlow { to { stroke-dashoffset: -10; } }
</style>

