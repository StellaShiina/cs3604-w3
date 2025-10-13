import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import LoginButton from '../../src/components/LoginButton'

describe('LoginButton 组件测试', () => {
  test('应该渲染登录按钮', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    expect(button).toBeInTheDocument()
  })

  test('应该显示正确的按钮文本', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    expect(screen.getByText('登录')).toBeInTheDocument()
  })

  test('点击按钮应该调用登录函数', async () => {
    const mockLogin = vi.fn().mockResolvedValue(undefined)
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    fireEvent.click(button)
    
    expect(mockLogin).toHaveBeenCalledWith('13800138000', '123456')
  })

  test('手机号为空时按钮应该被禁用', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    expect(button).toBeDisabled()
  })

  test('验证码为空时按钮应该被禁用', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode=""
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    expect(button).toBeDisabled()
  })

  test('手机号和验证码都为空时按钮应该被禁用', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="" 
        verificationCode=""
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    expect(button).toBeDisabled()
  })

  test('登录过程中应该显示加载状态', async () => {
    let resolvePromise: () => void
    const mockLogin = vi.fn(() => new Promise<void>(resolve => {
      resolvePromise = resolve
    }))
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    fireEvent.click(button)
    
    expect(screen.getByText('登录中...')).toBeInTheDocument()
    
    // 完成登录
    resolvePromise!()
    await waitFor(() => {
      expect(screen.queryByText('登录中...')).not.toBeInTheDocument()
    })
  })

  test('登录过程中按钮应该被禁用', async () => {
    let resolvePromise: () => void
    const mockLogin = vi.fn(() => new Promise<void>(resolve => {
      resolvePromise = resolve
    }))
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    fireEvent.click(button)
    
    const loadingButton = screen.getByRole('button', { name: '登录中...' })
    expect(loadingButton).toBeDisabled()
    
    // 完成登录
    resolvePromise!()
  })

  test('应该支持外部禁用状态', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
        disabled={true}
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    expect(button).toBeDisabled()
  })

  test('登录失败时应该处理错误', async () => {
    const mockLogin = vi.fn().mockRejectedValue(new Error('登录失败'))
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    fireEvent.click(button)
    
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('登录失败:', expect.any(Error))
    })
    
    consoleSpy.mockRestore()
  })

  test('应该具有正确的CSS类名', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    expect(button).toHaveClass('login-button')
  })

  test('有效输入时按钮应该可点击', () => {
    const mockLogin = vi.fn()
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    expect(button).not.toBeDisabled()
  })

  test('应该在登录完成后恢复按钮状态', async () => {
    const mockLogin = vi.fn().mockResolvedValue(undefined)
    
    render(
      <LoginButton 
        phoneNumber="13800138000" 
        verificationCode="123456"
        onLogin={mockLogin} 
      />
    )
    
    const button = screen.getByRole('button', { name: '登录' })
    fireEvent.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('登录')).toBeInTheDocument()
      expect(button).not.toBeDisabled()
    })
  })
})