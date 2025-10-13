import { render, screen, fireEvent } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import VerificationCodeInput from '../../src/components/VerificationCodeInput'

describe('VerificationCodeInput 组件测试', () => {
  test('应该渲染验证码输入框', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    expect(input).toBeInTheDocument()
  })

  test('应该显示正确的占位符文本', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    expect(screen.getByPlaceholderText('请输入验证码')).toBeInTheDocument()
  })

  test('应该只接受数字输入', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    
    // 输入包含字母的字符串
    fireEvent.change(input, { target: { value: 'abc123def' } })
    
    // 应该只保留数字
    expect(mockOnChange).toHaveBeenCalledWith('123')
  })

  test('应该限制输入长度为6位', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    
    // 输入超过6位的数字
    fireEvent.change(input, { target: { value: '1234567890' } })
    
    // 应该只保留前6位
    expect(mockOnChange).toHaveBeenCalledWith('123456')
  })

  test('应该支持自定义最大长度', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
        maxLength={4}
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    
    // 输入超过4位的数字
    fireEvent.change(input, { target: { value: '123456' } })
    
    // 应该只保留前4位
    expect(mockOnChange).toHaveBeenCalledWith('1234')
  })

  test('输入变化时应该调用onChange回调', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    fireEvent.change(input, { target: { value: '123' } })
    
    expect(mockOnChange).toHaveBeenCalledWith('123')
  })

  test('应该支持禁用状态', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
        disabled={true}
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    expect(input).toBeDisabled()
  })

  test('应该具有正确的maxLength属性', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    expect(input).toHaveAttribute('maxLength', '6')
  })

  test('应该具有正确的CSS类名', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    expect(input).toHaveClass('verification-code-input-field')
  })

  test('应该正确显示当前值', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="123456" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    expect(input).toHaveValue('123456')
  })

  test('应该过滤掉非数字字符', () => {
    const mockOnChange = vi.fn()
    
    render(
      <VerificationCodeInput 
        value="" 
        onChange={mockOnChange} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入验证码')
    
    // 测试各种非数字字符
    fireEvent.change(input, { target: { value: '1a2b3c!@#' } })
    
    expect(mockOnChange).toHaveBeenCalledWith('123')
  })
})