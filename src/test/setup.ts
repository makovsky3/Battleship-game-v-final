import '@testing-library/jest-dom/vitest'

// Mock matchMedia for components or libs expecting it
if (typeof window !== 'undefined' && !(window as any).matchMedia) {
  ;(window as any).matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })
}

// Mock ResizeObserver if not present
if (typeof (globalThis as any).ResizeObserver === 'undefined') {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  ;(globalThis as any).ResizeObserver = ResizeObserverMock as any
}
