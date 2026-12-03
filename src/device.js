/**
 * Check for a touch-first device: a phone, or a tablet without a trackpad. A media query
 * rather than the user agent, which iPadOS reports as a desktop's.
 *
 * @return {Boolean}    True on a touch-first device.
 */
export function isMobileDevice() {
    return window.matchMedia('(pointer: coarse) and (hover: none)').matches;
}
