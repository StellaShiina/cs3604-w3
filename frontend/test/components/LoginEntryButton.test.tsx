import { render, screen, fireEvent } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import LoginEntryButton from '../../src/components/LoginEntryButton'

describe('LoginEntryButton 组件测试', () => {
  test('应该渲染登录入口按钮', () => {
    const mockNavigate = vi.fn()
    
    render(<LoginEntryButton onNavigateToLogin={mockNavigate} />)
    
    const button = screen.getByRole('button', { name: '亲，请登录' })
    expect(button).toBeInTheDocument()
  })

  test('应该显示正确的按钮文本', () => {
    const mockNavigate = vi.fn()
    
    render(<LoginEntryButton onNavigateToLogin={mockNavigate} />)
    
    expect(screen.getByText('亲，请登录')).toBeInTheDocument()
  })

  test('点击按钮应该触发导航到登录页面', () => {
    const mockNavigate = vi.fn()
    
    render(<LoginEntryButton onNavigateToLogin={mockNavigate} />)
    
    const button = screen.getByRole('button', { name: '亲，请登录' })
    fireEvent.click(button)
    
    expect(mockNavigate).toHaveBeenCalledTimes(1)
  })

  test('按钮应该具有正确的CSS类名', () => {
    const mockNavigate = vi.fn()
    
    render(<LoginEntryButton onNavigateToLogin={mockNavigate} />)
    
    const button = screen.getByRole('button', { name: '亲，请登录' })
    expect(button).toHaveClass('login-entry-button')
  })

  test('按钮应该是可点击的', () => {
    const mockNavigate = vi.fn()
    
    render(<LoginEntryButton onNavigateToLogin={mockNavigate} />)
    
    const button = screen.getByRole('button', { name: '亲，请登录' })
    expect(button).not.toBeDisabled()
  })
})