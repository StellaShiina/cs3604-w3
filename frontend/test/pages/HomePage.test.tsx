import { render, screen, fireEvent } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import HomePage from '../../src/pages/HomePage'

// Mock LoginEntryButton组件
vi.mock('../../src/components/LoginEntryButton', () => ({
  default: ({ onNavigateToLogin }: any) => (
    <button
      data-testid="login-entry-button"
      onClick={onNavigateToLogin}
    >
      亲，请登录
    </button>
  )
}))

describe('HomePage 页面测试', () => {
  test('应该渲染首页标题', () => {
    render(<HomePage />)
    
    expect(screen.getByText('淘贝应用')).toBeInTheDocument()
  })

  test('应该渲染登录入口按钮', () => {
    render(<HomePage />)
    
    expect(screen.getByTestId('login-entry-button')).toBeInTheDocument()
  })

  test('应该显示正确的应用名称', () => {
    render(<HomePage />)
    
    const title = screen.getByRole('heading', { level: 1 })
    expect(title).toHaveTextContent('淘贝应用')
  })

  test('点击登录按钮应该触发导航处理', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    
    render(<HomePage />)
    
    const loginButton = screen.getByTestId('login-entry-button')
    fireEvent.click(loginButton)
    
    expect(consoleSpy).toHaveBeenCalledWith('导航到登录页面 - 功能未实现')
    
    consoleSpy.mockRestore()
  })

  test('应该具有正确的页面结构', () => {
    render(<HomePage />)
    
    const homePage = screen.getByText('淘贝应用').closest('.home-page')
    expect(homePage).toBeInTheDocument()
    
    const loginSection = screen.getByTestId('login-entry-button').closest('.login-section')
    expect(loginSection).toBeInTheDocument()
  })

  test('应该正确传递导航回调给登录入口按钮', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    
    render(<HomePage />)
    
    // 验证按钮存在
    const loginButton = screen.getByTestId('login-entry-button')
    expect(loginButton).toBeInTheDocument()
    
    // 点击按钮验证回调被调用
    fireEvent.click(loginButton)
    expect(consoleSpy).toHaveBeenCalledTimes(1)
    
    consoleSpy.mockRestore()
  })

  test('应该显示登录入口按钮的正确文本', () => {
    render(<HomePage />)
    
    expect(screen.getByText('亲，请登录')).toBeInTheDocument()
  })

  test('页面应该包含登录相关的区域', () => {
    render(<HomePage />)
    
    const loginSection = screen.getByTestId('login-entry-button').parentElement
    expect(loginSection).toHaveClass('login-section')
  })

  test('应该正确渲染页面布局', () => {
    render(<HomePage />)
    
    // 验证主要元素的存在和层次结构
    const homePage = screen.getByText('淘贝应用').closest('.home-page')
    const title = screen.getByRole('heading', { level: 1 })
    const loginSection = screen.getByTestId('login-entry-button').closest('.login-section')
    
    expect(homePage).toContainElement(title)
    expect(homePage).toContainElement(loginSection)
  })

  test('应该在未登录状态下显示登录入口', () => {
    render(<HomePage />)
    
    // 在当前骨架实现中，总是显示登录入口
    // 实际实现中应该根据用户登录状态决定是否显示
    const loginButton = screen.getByTestId('login-entry-button')
    expect(loginButton).toBeInTheDocument()
  })

  test('标题应该使用正确的HTML标签', () => {
    render(<HomePage />)
    
    const title = screen.getByText('淘贝应用')
    expect(title.tagName).toBe('H1')
  })
})