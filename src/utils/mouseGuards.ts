/**
 * Global mouse guards.
 *
 * Installed once, in the capture phase on `window`, before any app code runs,
 * so it wins over every other listener (including React's root listeners).
 *
 * 1. Right click is NOT blocked: `mousedown`/`mouseup`, `auxclick`, `click`,
 *    `contextmenu`, etc. for button 2 propagate normally so the app can
 *    register/record them. Only the native context menu is suppressed:
 *    `contextmenu` is cancelled with `preventDefault`, but propagation is left
 *    intact so listeners (e.g. Input Monitor's "Context Menu") still see it.
 *
 * 2. Mouse side buttons (3 = Back, 4 = Forward) must not navigate history.
 *    `preventDefault` cancels browser Back/Forward, but propagation is left
 *    intact so the app can still observe the buttons (e.g. Button Test's
 *    Side 1/Side 2, Input Monitor).
 */

/** Events on which side-button history navigation must be cancelled. */
const SIDE_BUTTON_EVENT_TYPES = ['mousedown', 'mouseup', 'auxclick', 'click'] as const

const SIDE_BACK_BUTTON = 3
const SIDE_FORWARD_BUTTON = 4

function isMouseEvent(event: Event): event is MouseEvent {
  return typeof (event as MouseEvent).button === 'number'
}

/** Prevent the native context menu, but let the app still see the event. */
function suppressContextMenu(event: Event): void {
  event.preventDefault()
}

/** Cancel browser Back/Forward from mouse side buttons, but let the app see them. */
function blockSideButtonNavigation(event: Event): void {
  if (!isMouseEvent(event)) return
  if (event.button !== SIDE_BACK_BUTTON && event.button !== SIDE_FORWARD_BUTTON) return
  event.preventDefault()
}

/** Install the guards; returns a cleanup that removes every listener. */
export function installMouseGuards(target: Window = window): () => void {
  target.addEventListener('contextmenu', suppressContextMenu, true)
  for (const type of SIDE_BUTTON_EVENT_TYPES) {
    target.addEventListener(type, blockSideButtonNavigation, true)
  }
  return () => {
    target.removeEventListener('contextmenu', suppressContextMenu, true)
    for (const type of SIDE_BUTTON_EVENT_TYPES) {
      target.removeEventListener(type, blockSideButtonNavigation, true)
    }
  }
}
