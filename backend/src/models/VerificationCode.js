class VerificationCode {
  constructor(phoneNumber, code, expiresAt = null) {
    this.phoneNumber = phoneNumber;
    this.code = code;
    this.expiresAt = expiresAt || new Date(Date.now() + 60 * 1000); // 60秒后过期
    this.createdAt = new Date();
    this.used = false;
  }

  isExpired() {
    return new Date() > this.expiresAt;
  }

  isValid(inputCode) {
    return !this.used && !this.isExpired() && this.code === inputCode;
  }

  markAsUsed() {
    this.used = true;
  }
}

// 内存存储（实际项目中应使用数据库）
const verificationCodes = new Map();

class VerificationCodeModel {
  static async save(phoneNumber, code) {
    const verificationCode = new VerificationCode(phoneNumber, code);
    verificationCodes.set(phoneNumber, verificationCode);
    return verificationCode;
  }

  static async findByPhone(phoneNumber) {
    return verificationCodes.get(phoneNumber) || null;
  }

  static async verify(phoneNumber, inputCode) {
    const verificationCode = await this.findByPhone(phoneNumber);
    
    if (!verificationCode) {
      return { valid: false, error: '验证码不存在' };
    }

    if (verificationCode.isExpired()) {
      verificationCodes.delete(phoneNumber);
      return { valid: false, error: '验证码已过期' };
    }

    if (verificationCode.used) {
      return { valid: false, error: '验证码已使用' };
    }

    if (verificationCode.code !== inputCode) {
      return { valid: false, error: '验证码错误' };
    }

    verificationCode.markAsUsed();
    return { valid: true };
  }

  static async cleanExpired() {
    const now = new Date();
    for (const [phoneNumber, code] of verificationCodes.entries()) {
      if (code.isExpired()) {
        verificationCodes.delete(phoneNumber);
      }
    }
  }

  static async clear() {
    verificationCodes.clear();
  }

  static generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}

module.exports = { VerificationCode, VerificationCodeModel };