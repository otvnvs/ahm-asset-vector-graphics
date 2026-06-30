<!-- ./src/components/VectorHeader.vue -->
<template>
  <header class="app-header">
    <div class="indicator-group">
      <h1 class="app-title">Vector Lab</h1>
      <div class="preview-dot" :style="{ backgroundColor: activeColor }"></div>
    </div>
    
    <div class="button-group">
      <button @click="$emit('undo')" class="ui-button" :disabled="disabledUndo">Undo</button>
      <button @click="$emit('clear')" class="ui-button button-clear">Clear</button>
    </div>
  </header>
</template>

<script setup>
defineProps({
  activeColor: String,
  disabledUndo: Boolean
})
defineEmits(['undo', 'clear'])
</script>

<style scoped>
.app-header {
  height: 56px; background-color: #18181b; border-bottom: 1px solid #27272a;
  display: flex; align-items: center; justify-content: space-between; padding: 0 16px; flex-shrink: 0;
}
.indicator-group, .button-group { display: flex; align-items: center; gap: 12px; }
.app-title { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #a1a1aa; }
.preview-dot { width: 14px; height: 14px; border-radius: 50%; border: 1px solid #3f3f46; }
.ui-button {
  font-family: inherit; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600;
  border: 1px solid transparent; background-color: #27272a; color: #e4e4e7; cursor: pointer;
}
.ui-button:active:not(:disabled) { background-color: #3f3f46; }
.ui-button:disabled { opacity: 0.3; cursor: not-allowed; }
.button-clear:active { color: #f87171; }
</style>

