<script setup>
import { ref, onMounted, computed } from 'vue'
import { saveCanvasState, loadCanvasState, clearStorageState, renderPathData } from '../../lib/paintStorage.js'
import VectorHeader from '../../components/VectorHeader.vue'
import ToolBar from '../../components/ToolBar.vue'
import VectorFooter from '../../components/VectorFooter.vue'

// DOM Anchor
const wrapperRef = ref(null)

// Application Vector Core State Array Data
const shapes = ref([])
const activeTool = ref('select')
const strokeWidth = ref(6)
const activeColor = ref('#3b82f6')

// Text Tool Inputs
const textBuffer = ref('Text')
const fontSize = ref(24)

// Operational Gesture States
const isInteracting = ref(false)
const startX = ref(0)
const startY = ref(0)
const currentPoints = ref([])
const liveShape = ref(null)
const selectedIndex = ref(null)

// Extract list of all unique embedded active gradient profiles in document
const activeGradients = computed(() => {
  return shapes.value
    .filter(s => s.gradient)
    .map(s => s.gradient)
})

// Touch Position Normalizer 
const getTouchPos = (event) => {
  if (!wrapperRef.value) return { x: 0, y: 0 }
  const touch = event.touches[0] || event.changedTouches[0]
  const rect = wrapperRef.value.getBoundingClientRect()
  return {
    x: Math.round(touch.clientX - rect.left),
    y: Math.round(touch.clientY - rect.top)
  }
}

onMounted(() => {
  shapes.value = loadCanvasState()
})

/* ==========================================================================
   HIT-TEST HOOKS FOR ADVANCED INTERFACES (SELECT, FILL, GRADIENT, PICKER)
   ========================================================================== */
const findShapeAtCoordinates = (x, y) => {
  for (let i = shapes.value.length - 1; i >= 0; i--) {
    const s = shapes.value[i]
    if (s.type === 'rect' && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i
    if (s.type === 'ellipse' && Math.pow(x - s.cx, 2) / Math.pow(s.rx, 2) + Math.pow(y - s.cy, 2) / Math.pow(s.ry, 2) <= 1) return i
    if (s.type === 'text' && x >= s.x && x <= s.x + 150 && y >= s.y - s.fontSize && y <= s.y) return i
    if (s.type === 'path' && s.points && s.points.some(p => Math.abs(p.x - x) < 20 && Math.abs(p.y - y) < 20)) return i
  }
  return -1
}

/* ==========================================================================
   TOUCH MOVEMENT CORE EXECUTION LIFECYCLES
   ========================================================================== */
const handleTouchStart = (event) => {
  isInteracting.value = true
  const { x, y } = getTouchPos(event)
  startX.value = x
  startY.value = y

  // 1. SELECTOR HIT TESTING
  if (activeTool.value === 'select') {
    selectedIndex.value = findShapeAtCoordinates(x, y)
    return
  }

  // 2. EYE DROPPER COLOR PICKER TOOL
  if (activeTool.value === 'picker') {
    const targetIdx = findShapeAtCoordinates(x, y)
    if (targetIdx >= 0) activeColor.value = shapes.value[targetIdx].stroke || '#ffffff'
    isInteracting.value = false
    return
  }

  // 3. BUCKET FILL TOOL
  if (activeTool.value === 'fill') {
    const targetIdx = findShapeAtCoordinates(x, y)
    if (targetIdx >= 0) shapes.value[targetIdx].fill = activeColor.value
    else wrapperRef.value.style.backgroundColor = activeColor.value // Flood background layer canvas container
    saveCanvasState(shapes.value)
    isInteracting.value = false
    return
  }

  // 4. INKSCAPE EDIT GRADIENT INJECTOR TOOL
  if (activeTool.value === 'gradient') {
    const targetIdx = findShapeAtCoordinates(x, y)
    if (targetIdx >= 0) {
      const gradId = `gradient-${Date.now()}`
      shapes.value[targetIdx].gradient = { id: gradId, colors: [activeColor.value, '#18181b'] }
      shapes.value[targetIdx].fill = `url(#${gradId})`
      saveCanvasState(shapes.value)
    }
    isInteracting.value = false
    return
  }

  // 5. VECTOR BRUSH TOOLS CAPTURES
  if (['freehand', 'calligraphy'].includes(activeTool.value)) {
    currentPoints.value = [{ x, y, w: activeTool.value === 'calligraphy' ? strokeWidth.value * 1.5 : strokeWidth.value }]
    return
  }

  // 6. BEZIER PEN CLICK CONTROLS
  if (activeTool.value === 'bezier') {
    if (currentPoints.value.length === 0) {
      currentPoints.value = [{ x, y }]
    } else {
      // Create cubic control points parameters between nodes
      const last = currentPoints.value[currentPoints.value.length - 1]
      currentPoints.value.push({
        x, y,
        isControl: true,
        cx1: Math.round(last.x + (x - last.x) / 3),
        cy1: Math.round(last.y),
        cx2: Math.round(last.x + (2 * (x - last.x)) / 3),
        cy2: Math.round(y)
      })
    }
    return
  }

  // 7. INKSCAPE VECTOR TEXT GENERATION TOOL
  if (activeTool.value === 'text') {
    shapes.value.push({
      type: 'text',
      x, y,
      text: textBuffer.value,
      fontSize: fontSize.value,
      fill: activeColor.value
    })
    saveCanvasState(shapes.value)
    isInteracting.value = false
  }
}

const handleTouchMove = (event) => {
  if (!isInteracting.value) return
  const { x, y } = getTouchPos(event)

  // 1. SELECT & MOVE TRANSLATION MATRIX STEP
  if (activeTool.value === 'select' && selectedIndex.value !== null && selectedIndex.value >= 0) {
    const s = shapes.value[selectedIndex.value]
    const dx = x - startX.value
    const dy = y - startY.value
    
    if (['rect', 'text'].includes(s.type)) { s.x += dx; s.y += dy; }
    else if (s.type === 'ellipse') { s.cx += dx; s.cy += dy; }
    else if (s.type === 'path' && s.points) { s.points = s.points.map(p => ({ ...p, x: p.x + dx, y: p.y + dy })) }
    
    startX.value = x
    startY.value = y
    return
  }

  // 2. LIVE BRUSH STREAMS
  if (['freehand', 'calligraphy'].includes(activeTool.value)) {
    currentPoints.value.push({ x, y, w: activeTool.value === 'calligraphy' ? strokeWidth.value * (1 + Math.sin(currentPoints.value.length / 5) * 0.4) : strokeWidth.value })
    return
  }

  // 3. SHAPE OVERLAY GENERATOR BLUEPRINTS
  const w = x - startX.value
  const h = y - startY.value

  if (activeTool.value === 'rect') {
    liveShape.value = { type: 'rect', x: w < 0 ? x : startX.value, y: h < 0 ? y : startY.value, w: Math.abs(w), h: Math.abs(h), stroke: activeColor.value, strokeWidth: strokeWidth.value, fill: 'none' }
  } else if (activeTool.value === 'ellipse') {
    liveShape.value = { type: 'ellipse', cx: startX.value + w / 2, cy: startY.value + h / 2, rx: Math.abs(w / 2), ry: Math.abs(h / 2), stroke: activeColor.value, strokeWidth: strokeWidth.value, fill: 'none' }
  }
}

const handleTouchEnd = () => {
  isInteracting.value = false
  if (['select', 'bezier', 'text', 'picker', 'fill', 'gradient'].includes(activeTool.value)) {
    if (activeTool.value === 'select') saveCanvasState(shapes.value)
    return
  }

  // Flush temporary points layout schemas onto the document store definitions
  if (['freehand', 'calligraphy'].includes(activeTool.value) && currentPoints.value.length > 0) {
    shapes.value.push({
      type: 'path',
      points: [...currentPoints.value],
      stroke: activeColor.value,
      strokeWidth: activeTool.value === 'calligraphy' ? 1 : strokeWidth.value,
      fill: activeTool.value === 'calligraphy' ? activeColor.value : 'none',
      calligraphic: activeTool.value === 'calligraphy'
    })
    currentPoints.value = []
  } else if (liveShape.value) {
    shapes.value.push(liveShape.value)
    liveShape.value = null
  }
  saveCanvasState(shapes.value)
}

// Complete Workspace Resets
const handleClear = () => {
  shapes.value = []
  currentPoints.value = []
  liveShape.value = null
  selectedIndex.value = null
  if (wrapperRef.value) wrapperRef.value.style.backgroundColor = '#0c0c0e'
  clearStorageState()
}

const handleUndo = () => {
  if (activeTool.value === 'bezier' && currentPoints.value.length > 0) {
    currentPoints.value.pop()
  } else {
    shapes.value.pop()
    selectedIndex.value = null
  }
  saveCanvasState(shapes.value)
}
</script>

<template>
  <div class="app-viewport">
    
    <VectorHeader 
      :active-color="activeColor" 
      :disabled-undo="shapes.length === 0 && currentPoints.length === 0" 
      @undo="handleUndo" 
      @clear="handleClear" 
    />

    <ToolBar v-model="activeTool" />

    <!-- Vector Workspace Processing Engine Layout Board -->
    <main class="canvas-wrapper" ref="wrapperRef">
      <svg class="vector-svg" @touchstart.prevent="handleTouchStart" @touchmove.prevent="handleTouchMove" @touchend.prevent="handleTouchEnd">
        
        <!-- Injector for live user-generated linear vector gradients -->
        <defs>
          <linearGradient v-for="grad in activeGradients" :key="grad.id" :id="grad.id" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" :stop-color="grad.colors[0]" />
            <stop offset="100%" :stop-color="grad.colors[1]" />
          </linearGradient>
        </defs>

        <!-- Document Global Layer Loop Render Core -->
        <g v-for="(shape, index) in shapes" :key="index">
          <path
            v-if="shape.type === 'path'" :d="renderPathData(shape)"
            :stroke="shape.stroke" :stroke-width="shape.strokeWidth" :fill="shape.fill"
            stroke-linecap="round" stroke-linejoin="round"
            :class="{ 'shape-selected': activeTool === 'select' && selectedIndex === index }"
          />
          <rect
            v-else-if="shape.type === 'rect'" :x="shape.x" :y="shape.y" :width="shape.w" :height="shape.h"
            :stroke="shape.stroke" :stroke-width="shape.strokeWidth" :fill="shape.fill"
            :class="{ 'shape-selected': activeTool === 'select' && selectedIndex === index }"
          />
          <ellipse
            v-else-if="shape.type === 'ellipse'" :cx="shape.cx" :cy="shape.cy" :rx="shape.rx" :ry="shape.ry"
            :stroke="shape.stroke" :stroke-width="shape.strokeWidth" :fill="shape.fill"
            :class="{ 'shape-selected': activeTool === 'select' && selectedIndex === index }"
          />
          <text
            v-else-if="shape.type === 'text'" :x="shape.x" :y="shape.y"
            :font-size="shape.fontSize" :fill="shape.fill" font-family="-apple-system, sans-serif" font-weight="bold"
            :class="{ 'shape-selected': activeTool === 'select' && selectedIndex === index }"
          >
            {{ shape.text }}
          </text>
        </g>
        
        <!-- Live Pointer Overlay Feedback Loops -->
        <g>
          <path
            v-if="['freehand', 'calligraphy', 'bezier'].includes(activeTool) && currentPoints.length > 0"
            :d="renderPathData({ points: currentPoints, calligraphic: activeTool === 'calligraphy', strokeWidth: strokeWidth })"
            :stroke="activeColor" :stroke-width="activeTool === 'calligraphy' ? 1 : strokeWidth"
            :fill="activeTool === 'calligraphy' ? activeColor : 'none'" stroke-linecap="round" stroke-linejoin="round"
          />
          <rect
            v-else-if="activeTool === 'rect' && liveShape"
            :x="liveShape.x" :y="liveShape.y" :width="liveShape.w" :height="liveShape.h"
            :stroke="liveShape.stroke" :stroke-width="liveShape.strokeWidth" fill="none"
          />
          <ellipse
            v-else-if="activeTool === 'ellipse' && liveShape"
            :cx="liveShape.cx" :cy="liveShape.cy" :rx="liveShape.rx" :ry="liveShape.ry"
            :stroke="liveShape.stroke" :stroke-width="liveShape.strokeWidth" fill="none"
          />
          <!-- Render helper connection nodes while building complex Bezier paths -->
          <circle v-for="(pt, idx) in currentPoints" :key="'cp-'+idx" :cx="pt.x" :cy="pt.y" r="4" fill="#ef4444" />
        </g>
      </svg>
    </main>

    <VectorFooter 
      v-model:size="strokeWidth" v-model:color="activeColor" :active-color="activeColor"
      :active-tool="activeTool" v-model:textBuffer="textBuffer" v-model:fontSize="fontSize" 
    />
  </div>
</template>

<style scoped>
.app-viewport {
  position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
  display: flex; flex-direction: column; background-color: #09090b; color: #f4f4f5; overflow: hidden;
}
@supports (-webkit-touch-callout: none) { .app-viewport { height: -webkit-fill-available; } }
.app-viewport * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.canvas-wrapper { flex: 1; position: relative; background-color: #0c0c0e; width: 100%; transition: background-color 0.2s ease; }
.vector-svg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: block; touch-action: none; }
.shape-selected { stroke-dasharray: 6 4; animation: svgBorderGlow 0.4s infinite linear; filter: drop-shadow(0 0 4px #3b82f6); }
@keyframes svgBorderGlow { to { stroke-dashoffset: -10; } }
</style>

