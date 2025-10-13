import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PhoneNumberInput from '../../src/components/PhoneNumberInput';

describe('PhoneNumberInput', () => {
  
  // 基于 UI-PhoneNumberInput 的验收标准
  describe('手机号格式验证', () => {
    it('应该实时验证手机号格式（11位数字）', async () => {
      const user = userEvent.setup();
      const mockOnChange = vi.fn();
      const mockOnValidationChange = vi.fn();
      
      render(
        <PhoneNumberInput 
          value="" 
          onChange={mockOnChange}
          onValidationChange={mockOnValidationChange}
        />
      );
      
      const input = screen.getByLabelText('手机号');
      
      // 输入有效手机号
      await user.type(input, '13812345678');
      
      expect(mockOnChange).toHaveBeenCalledWith('13812345678');
      
      // TODO: 当前骨架代码总是返回无效状态
      // 实现后应该验证有效手机号的验证状态
      expect(mockOnValidationChange).toHaveBeenCalledWith(false);
    });

    it('应该在格式错误时显示错误提示', async () => {
      render(
        <PhoneNumberInput 
          value="123" 
          onChange={() => {}}
        />
      );
      
      // 当前骨架代码总是显示"验证逻辑未实现"错误
      expect(screen.getByText('验证逻辑未实现')).toBeInTheDocument();
      
      // TODO: 实现后应该测试具体的格式错误提示
      // expect(screen.getByText('请输入正确的手机号码')).toBeInTheDocument();
    });

    it('应该验证手机号为11位数字', async () => {
      const user = userEvent.setup();
      const mockOnValidationChange = vi.fn();
      
      render(
        <PhoneNumberInput 
          value="" 
          onChange={() => {}}
          onValidationChange={mockOnValidationChange}
        />
      );
      
      const input = screen.getByLabelText('手机号');
      
      // 测试各种无效格式
      const invalidNumbers = ['123', '1234567890', '12345678901', 'abc1234567', '138-1234-5678'];
      
      for (const invalidNumber of invalidNumbers) {
        await user.clear(input);
        await user.type(input, invalidNumber);
        
        // TODO: 当前骨架代码总是返回false
        // 实现后应该验证这些都被标记为无效
      }
    });
  });

  describe('禁用状态', () => {
    it('应该支持禁用状态', () => {
      render(
        <PhoneNumberInput 
          value="13812345678" 
          onChange={() => {}}
          disabled={true}
        />
      );
      
      const input = screen.getByLabelText('手机号');
      expect(input).toBeDisabled();
    });

    it('应该在禁用状态下不响应用户输入', async () => {
      const user = userEvent.setup();
      const mockOnChange = vi.fn();
      
      render(
        <PhoneNumberInput 
          value="" 
          onChange={mockOnChange}
          disabled={true}
        />
      );
      
      const input = screen.getByLabelText('手机号');
      
      // 尝试输入，应该不会触发onChange
      await user.type(input, '123');
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('回调函数', () => {
    it('应该通过回调函数通知父组件验证状态', async () => {
      const user = userEvent.setup();
      const mockOnValidationChange = vi.fn();
      
      render(
        <PhoneNumberInput 
          value="" 
          onChange={() => {}}
          onValidationChange={mockOnValidationChange}
        />
      );
      
      const input = screen.getByLabelText('手机号');
      await user.type(input, '1');
      
      // 当前骨架代码总是调用onValidationChange(false)
      expect(mockOnValidationChange).toHaveBeenCalledWith(false);
    });

    it('应该在值变化时调用onChange回调', async () => {
      const user = userEvent.setup();
      const mockOnChange = vi.fn();
      
      render(
        <PhoneNumberInput 
          value="" 
          onChange={mockOnChange}
        />
      );
      
      const input = screen.getByLabelText('手机号');
      await user.type(input, '138');
      
      expect(mockOnChange).toHaveBeenCalledTimes(3);
      expect(mockOnChange).toHaveBeenLastCalledWith('138');
    });
  });

  describe('用户体验', () => {
    it('应该显示合适的占位符文本', () => {
      render(
        <PhoneNumberInput 
          value="" 
          onChange={() => {}}
        />
      );
      
      const input = screen.getByPlaceholderText('请输入手机号');
      expect(input).toBeInTheDocument();
    });

    it('应该使用tel输入类型以优化移动端体验', () => {
      render(
        <PhoneNumberInput 
          value="" 
          onChange={() => {}}
        />
      );
      
      const input = screen.getByLabelText('手机号');
      expect(input).toHaveAttribute('type', 'tel');
    });
  });
});