<!-- ./src/components/ToolBar.vue -->
<template>
  <div class="tool-selector-bar">
    <button 
      v-for="tool in tools" 
      :key="tool.id"
      @click="$emit('update:modelValue', tool.id)" 
      :class="{ 'tool-btn-active': modelValue === tool.id }" 
      class="tool-btn"
    >
      {{ tool.label }}
    </button>
  </div>
</template>

<script setup>
defineProps({ modelValue: String })
defineEmits(['update:modelValue'])

const tools = [
  { id: 'brush', label: 'Freehand' },
  { id: 'rect', label: 'Rectangle' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'select', label: 'Select & Move' }
]
</script>

<style scoped>
.tool-selector-bar {
  display: flex; background-color: #111113; border-bottom: 1px solid #27272a;
  padding: 8px 12px; gap: 8px; overflow-x: auto; flex-shrink: 0;
}
.tool-btn {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  flex: 1; min-width: 90px; padding: 8px 0; border-radius: 6px; font-size: 12px;
  font-weight: 600; text-align: center; border: 1px solid transparent;
  background-color: #18181b; color: #a1a1aa; cursor: pointer;
}
.tool-btn-active { background-color: #27272a; color: #ffffff; border-color: #3f3f46; }
</style>

