// ./src/lib/paintStorage.js
const STORAGE_KEY = 'ahm-asset-vector-graphics'

/**
 * Saves the structured array of vector nodes to LocalStorage
 * @param {Array} shapes 
 */
export function saveCanvasState(shapes) {
  if (!shapes) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shapes))
  } catch (error) {
    console.error('Inkscape Vector storage failed:', error)
  }
}

/**
 * Hydrates your reactive layer from saved text states
 * @returns {Array} Array of shapes
 */
export function loadCanvasState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return []
  try {
    return JSON.parse(saved)
  } catch (error) {
    console.error('Failed to parse vector data, resetting:', error)
    return []
  }
}

/**
 * Wipes out storage
 */
export function clearStorageState() {
  localStorage.removeItem(STORAGE_KEY)
}

/**
 * Converts standard coordinate markers into path curves.
 * If points contain pen pressure data, it creates varied calligraphic polygons.
 */
export function renderPathData(shape) {
  if (!shape.points || shape.points.length === 0) return ''
  const p = shape.points
  
  if (shape.calligraphic) {
    // Calligraphic rendering outlines paths as filled polygons using width/pressure properties
    if (p.length < 2) return ''
    let leftSide = []
    let rightSide = []
    
    p.forEach(pt => {
      const w = pt.w || shape.strokeWidth || 6
      // Draw a angled calligraphic nib offset vector (45 degrees)
      const dx = (w / 2) * Math.cos(Math.PI / 4)
      const dy = (w / 2) * Math.sin(Math.PI / 4)
      leftSide.push({ x: pt.x - dx, y: pt.y + dy })
      rightSide.unshift({ x: pt.x + dx, y: pt.y - dy })
    });
    
    const combined = [...leftSide, ...rightSide]
    let d = `M ${combined[0].x} ${combined[0].y}`
    for (let i = 1; i < combined.length; i++) {
      d += ` L ${combined[i].x} ${combined[i].y}`
    }
    return d + ' Z'
  }

  // Standard Bezier Curve / Freehand Line generator
  let d = `M ${p[0].x} ${p[0].y}`
  if (p.length === 1) return d + ` L ${p[0].x} ${p[0].y}`
  
  // Smooth points out using cubic bezier approximation segments
  for (let i = 1; i < p.length; i++) {
    if (p[i].isControl) {
      const cp = p[i]
      const next = p[i + 1] || cp
      d += ` C ${cp.cx1 || cp.x} ${cp.cy1 || cp.y}, ${cp.cx2 || cp.x} ${cp.cy2 || cp.y}, ${next.x} ${next.y}`
      i++ // Skip forward past explicit curve tracking nodes
    } else {
      d += ` L ${p[i].x} ${p[i].y}`
    }
  }
  return d
}

