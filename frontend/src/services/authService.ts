// 前端认证服务
// 处理与后端API的通信

interface SendCodeResponse {
  success: boolean;
  message: string;
  expiresIn?: number;
}

interface LoginResponse {
  success: boolean;
  message: string;
  userId?: string;
  token?: string;
}

interface VerifyTokenResponse {
  valid: boolean;
  userId?: string;
  error?: string;
}

class AuthService {
  private baseURL = 'http://localhost:3000/api/auth';

  // 发送验证码
  async sendVerificationCode(phoneNumber: string): Promise<SendCodeResponse> {
    try {
      const response = await fetch(`${this.baseURL}/send-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || '发送验证码失败');
      }

      return data;
    } catch (error) {
      console.error('发送验证码错误:', error);
      throw error;
    }
  }

  // 用户登录
  async login(phoneNumber: string, verificationCode: string): Promise<LoginResponse> {
    try {
      const response = await fetch(`${this.baseURL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber, verificationCode }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || '登录失败');
      }

      // 登录成功后保存token - 修复token路径
      if (data.data && data.data.token) {
        this.saveToken(data.data.token);
      }

      // 返回统一格式
      return {
        success: data.success,
        message: data.message,
        token: data.data ? data.data.token : undefined,
        userId: data.data && data.data.user ? data.data.user.id : undefined
      };
    } catch (error) {
      console.error('登录错误:', error);
      throw error;
    }
  }

  // 验证token
  async verifyToken(token?: string): Promise<VerifyTokenResponse> {
    try {
      const authToken = token || this.getToken();
      
      if (!authToken) {
        return { valid: false, error: 'Token不存在' };
      }

      const response = await fetch(`${this.baseURL}/validate-token`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      const data = await response.json();
      
      if (!response.ok) {
        // Token无效时清除本地存储
        if (response.status === 401) {
          this.removeToken();
        }
        return { valid: false, error: data.error || 'Token验证失败' };
      }

      return data;
    } catch (error) {
      console.error('验证token错误:', error);
      return { valid: false, error: '网络错误' };
    }
  }

  // 保存token到localStorage
  saveToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  // 从localStorage获取token
  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  // 从localStorage移除token
  removeToken(): void {
    localStorage.removeItem('authToken');
  }

  // 检查是否已登录
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // 登出
  logout(): void {
    this.removeToken();
  }
}

const authService = new AuthService();
export { authService };
export default authService;