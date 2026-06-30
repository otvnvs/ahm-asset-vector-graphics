<!-- ./src/components/VectorFooter.vue -->
<template>
  <footer class="app-footer">
    <div class="slider-container">
      <span class="slider-readout">Size: {{ size }}px</span>
      <input 
        type="range" 
        :value="size" 
        @input="$emit('update:size', Number($event.target.value))" 
        min="2" max="40" 
        class="stroke-range-slider" 
      />
    </div>

    <div class="palette-swiper">
      <button
        v-for="color in palette"
        :key="color"
        @click="$emit('update:color', color)"
        class="swatch-circle"
        :style="{ backgroundColor: color }"
      >
        <div v-if="activeColor === color" class="swatch-selection-indicator"></div>
      </button>
    </div>
  </footer>
</template>

<script setup>
defineProps({
  size: Number,
  activeColor: String
})
defineEmits(['update:size', 'update:color'])

const palette = ['#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899']
</script>

<style scoped>
.app-footer {
  background-color: #18181b; border-top: 1px solid #27272a;
  padding: 16px 16px calc(16px + env(safe-area-inset-bottom, 0px)) 16px;
  display: flex; flex-direction: column; gap: 16px; flex-shrink: 0;
}
.slider-container { display: flex; align-items: center; gap: 16px; }
.slider-readout { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 12px; font-weight: 600; color: #a1a1aa; width: 70px; }
.stroke-range-slider { flex: 1; height: 6px; border-radius: 3px; background-color: #27272a; outline: none; -webkit-appearance: none; }
.stroke-range-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background-color: #3b82f6; border: none; }
.palette-swiper { display: flex; gap: 14px; overflow-x: auto; padding: 4px 2px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.palette-swiper::-webkit-scrollbar { display: none; }
.swatch-circle { width: 42px; height: 42px; border-radius: 50%; border: none; flex-shrink: 0; position: relative; }
.swatch-circle:active { transform: scale(0.92); }
.swatch-selection-indicator { position: absolute; inset: 0; border-radius: 50%; border: 2px solid #ffffff; mix-blend-mode: difference; }
</style>

