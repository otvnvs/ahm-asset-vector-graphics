// ./src/lib/paintStorage.js
const STORAGE_KEY = 'mini_vector_workbench_state'

export function saveCanvasState(shapes) {
  if (!shapes) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shapes))
  } catch (error) {
    console.error('Vector geometry storage failed:', error)
  }
}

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

export function clearStorageState() {
  localStorage.removeItem(STORAGE_KEY)
}

