# Android Hybrid Mobile Vector Graphics Applet

A modular, touch-optimized vector graphics application built with Vue 3 and vanilla CSS. This project drops raster operations in favour of resolution-independent SVG structures stored natively within the browser environment.

## File and Architecture Blueprint

### 1. Storage Utility: `./src/lib/paintStorage.js`
The data abstraction and persistence engine for the workspace.
* Manages document lifecycle tracking via serialized JSON payloads in LocalStorage.
* Contains coordinate projection mathematical paths, mapping array indices to SVG syntax.
* Integrates path smoothing interpolation routines for calligraphic brush widths.

### 2. Layout Orchestrator: `./src/views/home/index.vue`
The core engine and main view state of the application.
* Standardizes asynchronous pointer telemetries (`touchstart`, `touchmove`, `touchend`).
* Routes dynamic event locations down into the active tool strategy matrix.
* Implements vector bounding calculations for shape hit-testing and geometric translation.
* Feeds real-time mathematical node outputs into live element rendering groups.

### 3. Header Controller: `./src/components/VectorHeader.vue`
The administrative control bar anchored at the top viewport boundary.
* Houses administrative execution triggers for history mutation (`Undo`) and document resets (`Clear`).
* Positions actions explicitly to the upper right corner using static geometric layouts.
* Displays current color swatch status loops via conditional native style bindings.

### 4. Toolbox Selector: `./src/components/ToolBar.vue`
The contextual navigation swiper defining active input modes.
* Exposes a horizontal, touch-swipe track hosting all 10 independent operational modes.
* Standardizes model-value emitters to handle component state synchronization.
* Controls visual selection states and layout flags across active tools.

### 5. Settings Interface: `./src/components/VectorFooter.vue`
The context-sensitive parameter controls located at the screen base.
* Dynamically reconfigures input fields based on the selected tool type (e.g., text, slider, info text).
* Controls numeric brush sizing thresholds using physical property slider elements.
* Wraps the native color grid array for setting fill color properties.

