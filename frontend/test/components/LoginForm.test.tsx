import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import LoginForm from '../../src/components/LoginForm';

describe('LoginForm Component', () => {
  const mockOnSubmit = vi.fn();
  const mockOnSendCode = vi.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnSendCode.mockClear();
  });

  test('应该渲染所有必需的表单元素', () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    // 验收标准：包含手机号输入框、验证码输入框、获取验证码按钮和登录按钮
    expect(screen.getByLabelText('手机号')).toBeInTheDocument();
    expect(screen.getByLabelText('验证码')).toBeInTheDocument();
    expect(screen.getByText('获取验证码')).toBeInTheDocument();
    expect(screen.getByText('登录')).toBeInTheDocument();
  });

  test('应该正确处理手机号输入', async () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    const phoneInput = screen.getByLabelText('手机号');
    
    // 验收标准：手机号输入框应该限制为11位数字
    fireEvent.change(phoneInput, { target: { value: '13800138000' } });
    expect(phoneInput.value).toBe('13800138000');

    // 测试超长输入被截断
    fireEvent.change(phoneInput, { target: { value: '138001380001234' } });
    expect(phoneInput.value).toBe('13800138000');
  });

  test('应该正确处理验证码输入', async () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    const codeInput = screen.getByLabelText('验证码');
    
    // 验收标准：验证码输入框应该限制为6位数字
    fireEvent.change(codeInput, { target: { value: '123456' } });
    expect(codeInput.value).toBe('123456');

    // 测试超长输入被截断
    fireEvent.change(codeInput, { target: { value: '1234567890' } });
    expect(codeInput.value).toBe('123456');
  });

  test('应该在点击获取验证码时调用onSendCode', async () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    const phoneInput = screen.getByLabelText('手机号');
    const sendCodeButton = screen.getByText('获取验证码');

    // 输入手机号
    fireEvent.change(phoneInput, { target: { value: '13800138000' } });
    
    // 点击获取验证码
    fireEvent.click(sendCodeButton);

    // 验收标准：应该调用onSendCode回调函数并传递手机号
    await waitFor(() => {
      expect(mockOnSendCode).toHaveBeenCalledWith('13800138000');
    });
  });

  test('应该在表单提交时调用onSubmit', async () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    const phoneInput = screen.getByLabelText('手机号');
    const codeInput = screen.getByLabelText('验证码');
    const submitButton = screen.getByText('登录');

    // 填写表单
    fireEvent.change(phoneInput, { target: { value: '13800138000' } });
    fireEvent.change(codeInput, { target: { value: '123456' } });
    
    // 提交表单
    fireEvent.click(submitButton);

    // 验收标准：应该调用onSubmit回调函数并传递手机号和验证码
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith('13800138000', '123456');
    });
  });

  test('应该显示错误消息', () => {
    const errorMessage = '登录失败，请重试';
    
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
        error={errorMessage}
      />
    );

    // 验收标准：应该显示传入的错误消息
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  test('应该在加载状态下禁用提交按钮', () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
        isLoading={true}
      />
    );

    const submitButton = screen.getByText('登录中...');

    // 验收标准：加载状态下按钮应该被禁用并显示加载文本
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent('登录中...');
  });

  test('应该实现验证码发送倒计时功能', async () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    const phoneInput = screen.getByLabelText('手机号');
    const sendCodeButton = screen.getByText('获取验证码');

    // 输入手机号并发送验证码
    fireEvent.change(phoneInput, { target: { value: '13800138000' } });
    fireEvent.click(sendCodeButton);

    // 验收标准：发送验证码后应该开始倒计时，按钮被禁用
    await waitFor(() => {
      expect(sendCodeButton).toBeDisabled();
      expect(sendCodeButton.textContent).toMatch(/\d+s/); // 应该显示倒计时
    });
  });

  test('应该验证手机号格式', async () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    const phoneInput = screen.getByLabelText('手机号');
    const sendCodeButton = screen.getByText('获取验证码');

    // 输入无效手机号
    fireEvent.change(phoneInput, { target: { value: '123' } });
    fireEvent.click(sendCodeButton);

    // 验收标准：无效手机号不应该触发发送验证码
    expect(mockOnSendCode).not.toHaveBeenCalled();
  });

  test('应该验证表单完整性', async () => {
    render(
      <LoginForm 
        onSubmit={mockOnSubmit} 
        onSendCode={mockOnSendCode} 
      />
    );

    const submitButton = screen.getByText('登录');

    // 不填写任何信息直接提交
    fireEvent.click(submitButton);

    // 验收标准：表单不完整时不应该触发提交
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });
});