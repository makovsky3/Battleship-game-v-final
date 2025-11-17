import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Toasts from './Toasts'

describe('Toasts Component', () => {
  const mockToasts = [
    { id: 1, text: 'Success message', type: 'success' as const },
    { id: 2, text: 'Error message', type: 'error' as const },
    { id: 3, text: 'Info message', type: 'info' as const },
    { id: 4, text: 'Default message' }, // No type specified
  ]

  describe('Rendering', () => {
    it('should render empty container when no toasts', () => {
      render(<Toasts toasts={[]} />)
      
      const container = document.querySelector('.fixed.right-4.top-16')
      expect(container).toBeInTheDocument()
      expect(container).toBeEmptyDOMElement()
    })

    it('should render all toasts when provided', () => {
      render(<Toasts toasts={mockToasts} />)
      
      expect(screen.getByText('Success message')).toBeInTheDocument()
      expect(screen.getByText('Error message')).toBeInTheDocument()
      expect(screen.getByText('Info message')).toBeInTheDocument()
      expect(screen.getByText('Default message')).toBeInTheDocument()
    })

    it('should render correct number of toast elements', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const toastElements = document.querySelectorAll('.flex.items-center.gap-2')
      expect(toastElements).toHaveLength(4)
    })
  })

  describe('Toast Types and Styling', () => {
    it('should apply success styling to success toasts', () => {
      render(<Toasts toasts={[{ id: 1, text: 'Success', type: 'success' }]} />)
      
      const successToast = document.querySelector('.border-green-500.text-green-300')
      expect(successToast).toBeInTheDocument()
      expect(screen.getByText('Success')).toBeInTheDocument()
    })

    it('should apply error styling to error toasts', () => {
      render(<Toasts toasts={[{ id: 1, text: 'Error', type: 'error' }]} />)
      
      const errorToast = document.querySelector('.border-red-500.text-red-300')
      expect(errorToast).toBeInTheDocument()
      expect(screen.getByText('Error')).toBeInTheDocument()
    })

    it('should apply info styling to info toasts', () => {
      render(<Toasts toasts={[{ id: 1, text: 'Info', type: 'info' }]} />)
      
      const infoToast = document.querySelector('.border-amber-500.text-amber-200')
      expect(infoToast).toBeInTheDocument()
      expect(screen.getByText('Info')).toBeInTheDocument()
    })

    it('should apply default styling to toasts without type', () => {
      render(<Toasts toasts={[{ id: 1, text: 'Default' }]} />)
      
      const defaultToast = document.querySelector('.border-amber-500.text-amber-200')
      expect(defaultToast).toBeInTheDocument()
      expect(screen.getByText('Default')).toBeInTheDocument()
    })

    it('should render alert icon in each toast', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const alertIcons = document.querySelectorAll('.w-4.h-4')
      expect(alertIcons).toHaveLength(4)
    })
  })

  describe('Layout and Positioning', () => {
    it('should have fixed positioning', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const container = document.querySelector('.fixed')
      expect(container).toBeInTheDocument()
    })

    it('should be positioned on the right side', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const container = document.querySelector('.right-4')
      expect(container).toBeInTheDocument()
    })

    it('should be positioned below the HUD', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const container = document.querySelector('.top-16')
      expect(container).toBeInTheDocument()
    })

    it('should have high z-index', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const container = document.querySelector('.z-50')
      expect(container).toBeInTheDocument()
    })

    it('should stack toasts vertically with spacing', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const container = document.querySelector('.space-y-2')
      expect(container).toBeInTheDocument()
    })
  })

  describe('Toast Content', () => {
    it('should display toast text correctly', () => {
      const testToast = { id: 1, text: 'Test message content' }
      render(<Toasts toasts={[testToast]} />)
      
      expect(screen.getByText('Test message content')).toBeInTheDocument()
    })

    it('should handle empty text', () => {
      const emptyToast = { id: 1, text: '' }
      render(<Toasts toasts={[emptyToast]} />)
      
      const toastElement = document.querySelector('.flex.items-center.gap-2')
      expect(toastElement).toBeInTheDocument()
    })

    it('should handle long text content', () => {
      const longToast = { id: 1, text: 'This is a very long toast message that should still render properly without breaking the layout' }
      render(<Toasts toasts={[longToast]} />)
      
      expect(screen.getByText(longToast.text)).toBeInTheDocument()
    })
  })

  describe('Unique Keys', () => {
    it('should render toasts in stable order by id/text', () => {
      render(<Toasts toasts={mockToasts} />)
      const toastElements = document.querySelectorAll('.flex.items-center.gap-2')
      expect(toastElements).toHaveLength(4)
      expect(toastElements[0]).toContainHTML('Success message')
      expect(toastElements[1]).toContainHTML('Error message')
      expect(toastElements[2]).toContainHTML('Info message')
      expect(toastElements[3]).toContainHTML('Default message')
    })
  })

  describe('Common Styling', () => {
    it('should apply common styling to all toasts', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const toastElements = document.querySelectorAll('.flex.items-center.gap-2')
      toastElements.forEach(toast => {
        expect(toast).toHaveClass('px-4', 'py-2', 'rounded', 'shadow-lg', 'text-sm')
        expect(toast).toHaveClass('backdrop-blur', 'bg-black/50', 'border')
      })
    })

    it('should have flex layout with gap', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const toastElements = document.querySelectorAll('.flex.items-center.gap-2')
      toastElements.forEach(toast => {
        expect(toast).toHaveClass('flex', 'items-center', 'gap-2')
      })
    })
  })

  describe('Multiple Toasts', () => {
    it('should render toasts in correct order', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const toastElements = document.querySelectorAll('.flex.items-center.gap-2')
      expect(toastElements[0]).toContainHTML('Success message')
      expect(toastElements[1]).toContainHTML('Error message')
      expect(toastElements[2]).toContainHTML('Info message')
      expect(toastElements[3]).toContainHTML('Default message')
    })

    it('should handle mixed toast types', () => {
      const mixedToasts = [
        { id: 1, text: 'First', type: 'success' as const },
        { id: 2, text: 'Second', type: 'error' as const },
        { id: 3, text: 'Third' }, // Default
      ]
      
      render(<Toasts toasts={mixedToasts} />)
      
      expect(document.querySelector('.border-green-500')).toBeInTheDocument()
      expect(document.querySelector('.border-red-500')).toBeInTheDocument()
      expect(document.querySelector('.border-amber-500')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have readable text contrast', () => {
      render(<Toasts toasts={mockToasts} />)
      
      // Check that text colors are applied for different toast types
      expect(document.querySelector('.text-green-300')).toBeInTheDocument()
      expect(document.querySelector('.text-red-300')).toBeInTheDocument()
      expect(document.querySelector('.text-amber-200')).toBeInTheDocument()
    })

    it('should have appropriate text size', () => {
      render(<Toasts toasts={mockToasts} />)
      
      const toastElements = document.querySelectorAll('.text-sm')
      expect(toastElements.length).toBe(4)
    })
  })
})
