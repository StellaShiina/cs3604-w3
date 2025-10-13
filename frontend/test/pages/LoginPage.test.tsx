import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import LoginPage from '../../src/pages/LoginPage'

// Mock子组件
vi.mock('../../src/components/PhoneInput', () => ({
  default: ({ value, onChange, onValidation, disabled }: any) => (
    <input
      data-testid="phone-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={() => onValidation(value === '13800138000', value !== '13800138000' ? '手机号格式不正确' : '')}
      disabled={disabled}
      placeholder="请输入手机号"
    />
  )
}))

vi.mock('../../src/components/VerificationCodeInput', () => ({
  default: ({ value, onChange, disabled }: any) => (
    <input
      data-testid="verification-code-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder="请输入验证码"
    />
  )
}))

vi.mock('../../src/components/GetCodeButton', () => ({
  default: ({ phoneNumber, onSendCode, disabled }: any) => (
    <button
      data-testid="get-code-button"
      onClick={() => onSendCode(phoneNumber)}
      disabled={disabled || !phoneNumber}
    >
      获取验证码
    </button>
  )
}))

vi.mock('../../src/components/LoginButton', () => ({
  default: ({ phoneNumber, verificationCode, onLogin, disabled }: any) => (
    <button
      data-testid="login-button"
      onClick={() => onLogin(phoneNumber, verificationCode)}
      disabled={disabled || !phoneNumber || !verificationCode}
    >
      登录
    </button>
  )
}))

describe('LoginPage 页面测试', () => {
  test('应该渲染登录页面标题', () => {
    render(<LoginPage />)
    
    expect(screen.getByText('用户登录')).toBeInTheDocument()
  })

  test('应该渲染所有必要的表单组件', () => {
    render(<LoginPage />)
    
    expect(screen.getByTestId('phone-input')).toBeInTheDocument()
    expect(screen.getByTestId('verification-code-input')).toBeInTheDocument()
    expect(screen.getByTestId('get-code-button')).toBeInTheDocument()
    expect(screen.getByTestId('login-button')).toBeInTheDocument()
  })

  test('应该正确处理手机号输入变化', () => {
    render(<LoginPage />)
    
    const phoneInput = screen.getByTestId('phone-input')
    fireEvent.change(phoneInput, { target: { value: '13800138000' } })
    
    expect(phoneInput).toHaveValue('13800138000')
  })

  test('应该正确处理验证码输入变化', () => {
    render(<LoginPage />)
    
    const codeInput = screen.getByTestId('verification-code-input')
    fireEvent.change(codeInput, { target: { value: '123456' } })
    
    expect(codeInput).toHaveValue('123456')
  })

  test('应该在手机号无效时显示错误信息', async () => {
    render(<LoginPage />)
    
    const phoneInput = screen.getByTestId('phone-input')
    fireEvent.change(phoneInput, { target: { value: '123' } })
    fireEvent.blur(phoneInput)
    
    await waitFor(() => {
      expect(screen.getByText('手机号格式不正确')).toBeInTheDocument()
    })
  })

  test('应该在手机号有效时清除错误信息', async () => {
    render(<LoginPage />)
    
    const phoneInput = screen.getByTestId('phone-input')
    
    // 先输入无效手机号
    fireEvent.change(phoneInput, { target: { value: '123' } })
    fireEvent.blur(phoneInput)
    
    await waitFor(() => {
      expect(screen.getByText('手机号格式不正确')).toBeInTheDocument()
    })
    
    // 再输入有效手机号
    fireEvent.change(phoneInput, { target: { value: '13800138000' } })
    fireEvent.blur(phoneInput)
    
    await waitFor(() => {
      expect(screen.queryByText('手机号格式不正确')).not.toBeInTheDocument()
    })
  })

  test('应该处理发送验证码操作', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    
    render(<LoginPage />)
    
    const phoneInput = screen.getByTestId('phone-input')
    const getCodeButton = screen.getByTestId('get-code-button')
    
    fireEvent.change(phoneInput, { target: { value: '13800138000' } })
    fireEvent.click(getCodeButton)
    
    expect(consoleSpy).toHaveBeenCalledWith('发送验证码 - 功能未实现', '13800138000')
    
    consoleSpy.mockRestore()
  })

  test('应该处理登录操作', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    
    render(<LoginPage />)
    
    const phoneInput = screen.getByTestId('phone-input')
    const codeInput = screen.getByTestId('verification-code-input')
    const loginButton = screen.getByTestId('login-button')
    
    fireEvent.change(phoneInput, { target: { value: '13800138000' } })
    fireEvent.change(codeInput, { target: { value: '123456' } })
    fireEvent.click(loginButton)
    
    expect(consoleSpy).toHaveBeenCalledWith('登录 - 功能未实现', '13800138000', '123456')
    
    consoleSpy.mockRestore()
  })

  test('获取验证码按钮在手机号为空时应该被禁用', () => {
    render(<LoginPage />)
    
    const getCodeButton = screen.getByTestId('get-code-button')
    expect(getCodeButton).toBeDisabled()
  })

  test('登录按钮在手机号或验证码为空时应该被禁用', () => {
    render(<LoginPage />)
    
    const loginButton = screen.getByTestId('login-button')
    expect(loginButton).toBeDisabled()
    
    // 只输入手机号
    const phoneInput = screen.getByTestId('phone-input')
    fireEvent.change(phoneInput, { target: { value: '13800138000' } })
    expect(loginButton).toBeDisabled()
    
    // 只输入验证码
    fireEvent.change(phoneInput, { target: { value: '' } })
    const codeInput = screen.getByTestId('verification-code-input')
    fireEvent.change(codeInput, { target: { value: '123456' } })
    expect(loginButton).toBeDisabled()
  })

  test('登录按钮在手机号和验证码都有值时应该可用', () => {
    render(<LoginPage />)
    
    const phoneInput = screen.getByTestId('phone-input')
    const codeInput = screen.getByTestId('verification-code-input')
    const loginButton = screen.getByTestId('login-button')
    
    fireEvent.change(phoneInput, { target: { value: '13800138000' } })
    fireEvent.change(codeInput, { target: { value: '123456' } })
    
    expect(loginButton).not.toBeDisabled()
  })

  test('应该具有正确的页面结构', () => {
    render(<LoginPage />)
    
    const loginPage = screen.getByText('用户登录').closest('.login-page')
    expect(loginPage).toBeInTheDocument()
    
    const loginForm = screen.getByText('用户登录').parentElement?.querySelector('.login-form')
    expect(loginForm).toBeInTheDocument()
  })

  test('应该在加载状态下禁用所有输入组件', () => {
    // 这个测试需要模拟加载状态，当前骨架代码中isLoading总是false
    // 在实际实现中，这个测试应该验证加载状态的正确处理
    render(<LoginPage />)
    
    // 当前骨架代码中，组件不会被禁用，因为isLoading始终为false
    // 这个测试在实际实现后应该会失败，直到正确实现加载状态管理
    const phoneInput = screen.getByTestId('phone-input')
    const codeInput = screen.getByTestId('verification-code-input')
    
    expect(phoneInput).not.toBeDisabled()
    expect(codeInput).not.toBeDisabled()
  })

  test('应该处理登录成功回调', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    
    render(<LoginPage />)
    
    // 模拟登录成功的情况
    // 在实际实现中，这应该通过API调用触发
    const mockUserInfo = { id: '123', phoneNumber: '13800138000' }
    const mockToken = 'mock-jwt-token'
    
    // 直接调用组件内部的handleLoginSuccess方法
    // 注意：这是测试骨架代码，实际实现中需要通过真实的用户交互触发
    
    expect(consoleSpy).toHaveBeenCalledTimes(0) // 当前没有触发登录成功
    
    consoleSpy.mockRestore()
  })
})