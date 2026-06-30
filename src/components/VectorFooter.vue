<!-- ./src/components/VectorFooter.vue -->
<template>
  <footer class="app-footer">
    
    <!-- Context Parameter Multi-Row Deck -->
    <div class="context-controls">
      <!-- Context Row: Text Editing Inputs -->
      <div v-if="activeTool === 'text'" class="context-row">
        <input 
          type="text" 
          :value="textBuffer" 
          @input="$emit('update:textBuffer', $event.target.value)" 
          placeholder="Type vector text here..."
          class="text-input-field" 
        />
        <select 
          :value="fontSize" 
          @change="$emit('update:fontSize', Number($event.target.value))"
          class="font-size-select"
        >
          <option v-for="size in" :key="size" :value="size">{{ size }}px</option>
        </select>
      </div>

      <!-- Context Row: Gradient Mode Settings -->
      <div v-if="activeTool === 'gradient'" class="context-row gradient-info-banner">
        <span>Tap an object to drop a linear multi-color gradient profile overlay</span>
      </div>

      <!-- General Stroke Width Slider Range Row -->
      <div v-if="['rect','ellipse','bezier','freehand','calligraphy'].includes(activeTool)" class="context-row slider-container">
        <span class="slider-readout">Width: {{ size }}px</span>
        <input 
          type="range" 
          :value="size" 
          @input="$emit('update:size', Number($event.target.value))" 
          min="2" max="40" 
          class="stroke-range-slider" 
        />
      </div>
    </div>

    <!-- Horizontal Native Color Palette Matrix -->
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
  activeColor: String,
  activeTool: String,
  textBuffer: String,
  fontSize: Number
})
defineEmits(['update:size', 'update:color', 'update:textBuffer', 'update:fontSize'])

const palette = ['#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899']
</script>

<style scoped>
.app-footer {
  background-color: #18181b;
  border-top: 1px solid #27272a;
  padding: 12px 16px calc(16px + env(safe-area-inset-bottom, 0px)) 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}
.context-controls {
  min-height: 36px;
  display: flex;
  align-items: center;
}
.context-row {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 12px;
}
.text-input-field {
  flex: 1;
  background-color: #09090b;
  border: 1px solid #27272a;
  border-radius: 6px;
  padding: 6px 12px;
  color: #ffffff;
  font-size: 13px;
  outline: none;
}
.font-size-select {
  background-color: #27272a;
  border: 1px solid #3f3f46;
  color: white;
  padding: 6px;
  border-radius: 6px;
  font-size: 12px;
}
.gradient-info-banner {
  font-size: 12px;
  color: #a1a1aa;
}
.slider-container { display: flex; align-items: center; gap: 16px; }
.slider-readout { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 12px; font-weight: 600; color: #a1a1aa; width: 80px; }
.stroke-range-slider { flex: 1; height: 6px; border-radius: 3px; background-color: #27272a; outline: none; -webkit-appearance: none; }
.stroke-range-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background-color: #3b82f6; border: none; }
.palette-swiper { display: flex; gap: 14px; overflow-x: auto; padding: 4px 2px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.palette-swiper::-webkit-scrollbar { display: none; }
.swatch-circle { width: 42px; height: 42px; border-radius: 50%; border: none; flex-shrink: 0; position: relative; }
.swatch-circle:active { transform: scale(0.92); }
.swatch-selection-indicator { position: absolute; inset: 0; border-radius: 50%; border: 2px solid #ffffff; mix-blend-mode: difference; }
</style>

