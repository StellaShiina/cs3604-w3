import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface LoginResponse {
  success: boolean;
  data?: {
    user: {
      id: string;
      phoneNumber: string;
    };
    token: string;
  };
  message?: string;
}

export interface RegisterResponse {
  success: boolean;
  data?: {
    user: {
      id: string;
      phoneNumber: string;
    };
    token: string;
  };
  message?: string;
}

export interface SendCodeResponse {
  success: boolean;
  message?: string;
}

class AuthService {
  private apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
  });

  // 发送验证码（注册用）
  async sendVerificationCode(phoneNumber: string): Promise<SendCodeResponse> {
    try {
      const response = await this.apiClient.post('/auth/send-verification-code', {
        phoneNumber
      });
      
      return {
        success: response.data.success,
        message: response.data.message
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.error || '网络错误'
      };
    }
  }

  // 发送登录验证码
  async sendLoginVerificationCode(phoneNumber: string): Promise<SendCodeResponse> {
    try {
      const response = await this.apiClient.post('/auth/send-login-verification-code', {
        phoneNumber
      });
      
      return {
        success: response.data.success,
        message: response.data.message
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.error || '网络错误'
      };
    }
  }

  // 用户登录
  async login(phoneNumber: string, verificationCode: string): Promise<LoginResponse> {
    try {
      const response = await this.apiClient.post('/auth/login', {
        phoneNumber,
        verificationCode
      });
      
      return {
        success: response.data.success,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.error || error.response?.data?.message || '网络错误'
      };
    }
  }

  // 用户注册
  async register(phoneNumber: string, verificationCode: string, agreeToTerms: boolean): Promise<RegisterResponse> {
    try {
      const response = await this.apiClient.post('/auth/register', {
        phoneNumber,
        verificationCode,
        agreeToTerms
      });
      
      return {
        success: response.data.success,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || '网络错误'
      };
    }
  }

  // 验证手机号格式
  validatePhoneNumber(phoneNumber: string): boolean {
    return /^1[3-9]\d{9}$/.test(phoneNumber);
  }
}

export default new AuthService();