/**
 * Pointer events originating from app chrome or interactive controls should
 * not count as test input. Without this, pressing Stop/Reset or clicking the
 * sidebar would pollute measurements.
 */

const INTERACTIVE_SELECTOR = [
  'button',
  'a[href]',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[role="button"]',
  '[role="tab"]',
  '[role="slider"]',
  '[role="switch"]',
  '[role="menuitem"]',
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[role="group"]',
  '[contenteditable="true"]',
  '[data-ignore-input]',
].join(', ')

const CHROME_SELECTOR = [
  'header',
  'nav',
  'aside',
  'footer',
  '[data-app-chrome]',
  '[data-ignore-input]',
  '[data-test-controls]',
].join(', ')

export function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null
}

export function isAppChromeTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(CHROME_SELECTOR) !== null
}

/** True when a pointer event should count as test input. */
export function isTrackablePointerEvent(event: { target: EventTarget | null; pointerType?: string }): boolean {
  if (event.pointerType !== undefined && event.pointerType !== '' && event.pointerType !== 'mouse') return false
  if (isInteractiveTarget(event.target)) return false
  if (isAppChromeTarget(event.target)) return false
  return true
}
