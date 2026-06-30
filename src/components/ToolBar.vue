<!-- ./src/components/ToolBar.vue -->
<template>
  <div class="inkscape-toolbox">
    <div class="toolbox-scroll-container">
      <button 
        v-for="tool in tools" 
        :key="tool.id"
        @click="$emit('update:modelValue', tool.id)" 
        :class="{ 'tool-btn-active': modelValue === tool.id }" 
        class="tool-btn"
        :title="tool.description"
      >
        <span class="tool-icon">{{ tool.icon }}</span>
        <span class="tool-label">{{ tool.label }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({ modelValue: String })
defineEmits(['update:modelValue'])

const tools = [
  { id: 'select', label: 'Select', icon: '', description: 'Select and transform objects' },
  { id: 'rect', label: 'Rectangle', icon: '', description: 'Draw rectangles and squares' },
  { id: 'ellipse', label: 'Circle/Arc', icon: '', description: 'Draw circles, ellipses, and arcs' },
  { id: 'bezier', label: 'Bezier', icon: '', description: 'Draw bezier curves and straight lines' },
  { id: 'freehand', label: 'Freehand', icon: '', description: 'Draw freehand lines' },
  { id: 'calligraphy', label: 'Calligraphy', icon: '', description: 'Draw calligraphic or brush-like strokes' },
  { id: 'text', label: 'Text', icon: '', description: 'Create and edit text objects' },
  { id: 'gradient', label: 'Gradient', icon: '', description: 'Create and edit gradients' },
  { id: 'picker', label: 'Dropper', icon: '', description: 'Pick colors from existing elements' },
  { id: 'fill', label: 'Bucket Fill', icon: '', description: 'Fill bounded areas or change element fills' }
]
</script>

<style scoped>
.inkscape-toolbox {
  background-color: #111113;
  border-bottom: 1px solid #27272a;
  flex-shrink: 0;
  width: 100%;
}
.toolbox-scroll-container {
  display: flex;
  padding: 8px 12px;
  gap: 6px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.toolbox-scroll-container::-webkit-scrollbar {
  display: none;
}
.tool-btn {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  border: 1px solid transparent;
  background-color: #18181b;
  color: #a1a1aa;
  cursor: pointer;
  transition: all 0.15s ease;
}
.tool-icon {
  font-size: 13px;
  color: #e4e4e7;
}
.tool-btn-active {
  background-color: #27272a;
  color: #ffffff;
  border-color: #3f3f46;
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.4);
}
.tool-btn-active .tool-icon {
  color: #3b82f6;
}
</style>

