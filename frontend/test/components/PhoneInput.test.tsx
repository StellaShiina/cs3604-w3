import { render, screen, fireEvent } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import PhoneInput from '../../src/components/PhoneInput'

describe('PhoneInput 组件测试', () => {
  test('应该渲染手机号输入框', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入手机号')
    expect(input).toBeInTheDocument()
  })

  test('应该显示正确的占位符文本', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    expect(screen.getByPlaceholderText('请输入手机号')).toBeInTheDocument()
  })

  test('应该接受有效的手机号格式', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="13800138000" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    // 验证回调应该被调用，表示手机号有效
    expect(mockOnValidation).toHaveBeenCalledWith(true, '')
  })

  test('应该拒绝无效的手机号格式', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="123" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    // 验证回调应该被调用，表示手机号无效
    expect(mockOnValidation).toHaveBeenCalledWith(false, '请输入正确的手机号码')
  })

  test('应该显示错误信息当手机号无效时', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="123" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    expect(screen.getByText('请输入正确的手机号码')).toBeInTheDocument()
  })

  test('输入变化时应该调用onChange回调', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入手机号')
    fireEvent.change(input, { target: { value: '138' } })
    
    expect(mockOnChange).toHaveBeenCalledWith('138')
  })

  test('应该支持禁用状态', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
        disabled={true}
      />
    )
    
    const input = screen.getByPlaceholderText('请输入手机号')
    expect(input).toBeDisabled()
  })

  test('应该具有正确的输入类型', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入手机号')
    expect(input).toHaveAttribute('type', 'tel')
  })

  test('无效手机号时应该添加错误样式类', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    render(
      <PhoneInput 
        value="123" 
        onChange={mockOnChange} 
        onValidation={mockOnValidation} 
      />
    )
    
    const input = screen.getByPlaceholderText('请输入手机号')
    expect(input).toHaveClass('error')
  })

  test('应该验证中国大陆手机号格式（11位，1开头）', () => {
    const mockOnChange = vi.fn()
    const mockOnValidation = vi.fn()
    
    const validPhones = ['13800138000', '15912345678', '18888888888']
    const invalidPhones = ['12345678901', '23800138000', '1380013800']
    
    validPhones.forEach(phone => {
      render(
        <PhoneInput 
          value={phone} 
          onChange={mockOnChange} 
          onValidation={mockOnValidation} 
        />
      )
      expect(mockOnValidation).toHaveBeenCalledWith(true, '')
      mockOnValidation.mockClear()
    })
    
    invalidPhones.forEach(phone => {
      render(
        <PhoneInput 
          value={phone} 
          onChange={mockOnChange} 
          onValidation={mockOnValidation} 
        />
      )
      expect(mockOnValidation).toHaveBeenCalledWith(false, '请输入正确的手机号码')
      mockOnValidation.mockClear()
    })
  })
})