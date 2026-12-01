import { MouseSensor as DndKitMouseSensor, TouchSensor as DndKitTouchSensor } from '@dnd-kit/core'

const ignoreInteractiveElements = ({ handler, ...activator }) => ({
  ...activator,
  handler(event, options) {
    // Let nested editors and menu controls handle pointer input without starting a drag.
    if (event.target.closest?.('[data-no-dnd]')) return false
    return handler(event, options)
  },
})

export class MouseSensor extends DndKitMouseSensor {
  static activators = DndKitMouseSensor.activators.map(ignoreInteractiveElements)
}

export class TouchSensor extends DndKitTouchSensor {
  static activators = DndKitTouchSensor.activators.map(ignoreInteractiveElements)
}

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Block DnD event propagation if element have 'data-no-dnd' attribute
