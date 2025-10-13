// 内存数据库实现，用于开发和测试
class Database {
  constructor() {
    this.users = new Map(); // phone_number -> user object
    this.verificationCodes = new Map(); // phone_number -> code object
  }

  connect(dbPath = null) {
    console.log('使用内存数据库');
    this.initTables();
    return this;
  }

  initTables() {
    // 内存数据库不需要创建表，使用Map存储
    console.log('内存数据库初始化完成');
  }

  close() {
    // 清空内存数据
    this.users.clear();
    this.verificationCodes.clear();
    console.log('内存数据库已关闭');
  }

  // 创建用户
  createUser(phoneNumber) {
    return new Promise((resolve, reject) => {
      try {
        if (this.users.has(phoneNumber)) {
          resolve({ id: this.users.get(phoneNumber).id, phone_number: phoneNumber });
          return;
        }

        const user = {
          id: Date.now(), // 使用时间戳作为ID
          phone_number: phoneNumber,
          created_at: new Date().toISOString()
        };

        this.users.set(phoneNumber, user);
        resolve(user);
      } catch (error) {
        reject(error);
      }
    });
  }

  // 根据手机号查找用户
  findUserByPhone(phoneNumber) {
    return new Promise((resolve, reject) => {
      try {
        const user = this.users.get(phoneNumber);
        resolve(user || null);
      } catch (error) {
        reject(error);
      }
    });
  }

  // 根据手机号查找用户（别名方法）
  getUserByPhone(phoneNumber) {
    return this.findUserByPhone(phoneNumber);
  }

  // 保存验证码
  saveVerificationCode(phoneNumber, code, expiresAt) {
    return new Promise((resolve, reject) => {
      try {
        const codeData = {
          id: Date.now(),
          phone_number: phoneNumber,
          code: code,
          expires_at: expiresAt,
          used: false,
          created_at: new Date().toISOString()
        };

        this.verificationCodes.set(phoneNumber, codeData);
        resolve(codeData);
      } catch (error) {
        reject(error);
      }
    });
  }

  // 获取验证码
  getVerificationCode(phoneNumber) {
    return new Promise((resolve, reject) => {
      try {
        const codeData = this.verificationCodes.get(phoneNumber);
        resolve(codeData || null);
      } catch (error) {
        reject(error);
      }
    });
  }

  // 验证验证码
  verifyCode(phoneNumber, code) {
    return new Promise((resolve, reject) => {
      try {
        const codeData = this.verificationCodes.get(phoneNumber);
        
        if (!codeData) {
          resolve(null);
          return;
        }

        // 检查验证码是否匹配
        if (codeData.code === code && !codeData.used) {
          // 检查是否过期
          if (new Date() > new Date(codeData.expires_at)) {
            this.verificationCodes.delete(phoneNumber);
            resolve({ expired: true });
            return;
          }
          
          // 标记为已使用并删除验证码
          this.verificationCodes.delete(phoneNumber);
          resolve(codeData);
        } else {
          resolve(null);
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  // 清理过期验证码
  cleanExpiredCodes() {
    return new Promise((resolve, reject) => {
      try {
        const now = new Date();
        for (const [phoneNumber, codeData] of this.verificationCodes.entries()) {
          if (now > new Date(codeData.expires_at)) {
            this.verificationCodes.delete(phoneNumber);
          }
        }
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }
}

module.exports = new Database();