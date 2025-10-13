import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import GetCodeButton from '../../src/components/GetCodeButton'

describe('GetCodeButton 组件测试', () => {
  test('应该渲染获取验证码按钮', () => {
    const mockSendCode = vi.fn()
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    expect(button).toBeInTheDocument()
  })

  test('应该显示正确的按钮文本', () => {
    const mockSendCode = vi.fn()
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
      />
    )
    
    expect(screen.getByText('获取验证码')).toBeInTheDocument()
  })

  test('点击按钮应该调用发送验证码函数', async () => {
    const mockSendCode = vi.fn().mockResolvedValue(undefined)
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    fireEvent.click(button)
    
    expect(mockSendCode).toHaveBeenCalledWith('13800138000')
  })

  test('手机号为空时按钮应该被禁用', () => {
    const mockSendCode = vi.fn()
    
    render(
      <GetCodeButton 
        phoneNumber="" 
        onSendCode={mockSendCode} 
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    expect(button).toBeDisabled()
  })

  test('发送验证码后应该开始倒计时', async () => {
    const mockSendCode = vi.fn().mockResolvedValue(undefined)
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
        cooldownTime={60}
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    fireEvent.click(button)
    
    await waitFor(() => {
      expect(screen.getByText(/\d+s后重新获取/)).toBeInTheDocument()
    })
  })

  test('倒计时期间按钮应该被禁用', async () => {
    const mockSendCode = vi.fn().mockResolvedValue(undefined)
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
        cooldownTime={60}
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    fireEvent.click(button)
    
    await waitFor(() => {
      const countdownButton = screen.getByRole('button')
      expect(countdownButton).toBeDisabled()
    })
  })

  test('发送过程中应该显示加载状态', async () => {
    let resolvePromise: () => void
    const mockSendCode = vi.fn(() => new Promise<void>(resolve => {
      resolvePromise = resolve
    }))
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    fireEvent.click(button)
    
    expect(screen.getByText('发送中...')).toBeInTheDocument()
    
    // 完成发送
    resolvePromise!()
    await waitFor(() => {
      expect(screen.queryByText('发送中...')).not.toBeInTheDocument()
    })
  })

  test('发送过程中按钮应该被禁用', async () => {
    let resolvePromise: () => void
    const mockSendCode = vi.fn(() => new Promise<void>(resolve => {
      resolvePromise = resolve
    }))
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    fireEvent.click(button)
    
    const loadingButton = screen.getByRole('button', { name: '发送中...' })
    expect(loadingButton).toBeDisabled()
    
    // 完成发送
    resolvePromise!()
  })

  test('应该支持自定义倒计时时间', async () => {
    const mockSendCode = vi.fn().mockResolvedValue(undefined)
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
        cooldownTime={30}
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    fireEvent.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('30s后重新获取')).toBeInTheDocument()
    })
  })

  test('应该支持外部禁用状态', () => {
    const mockSendCode = vi.fn()
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
        disabled={true}
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    expect(button).toBeDisabled()
  })

  test('发送失败时应该处理错误', async () => {
    const mockSendCode = vi.fn().mockRejectedValue(new Error('发送失败'))
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    fireEvent.click(button)
    
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('发送验证码失败:', expect.any(Error))
    })
    
    consoleSpy.mockRestore()
  })

  test('应该具有正确的CSS类名', () => {
    const mockSendCode = vi.fn()
    
    render(
      <GetCodeButton 
        phoneNumber="13800138000" 
        onSendCode={mockSendCode} 
      />
    )
    
    const button = screen.getByRole('button', { name: '获取验证码' })
    expect(button).toHaveClass('get-code-button')
  })
})