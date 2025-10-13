const { v4: uuidv4 } = require('uuid');

class User {
  constructor(phoneNumber, id = null) {
    this.id = id || uuidv4();
    this.phoneNumber = phoneNumber;
    this.phone_number = phoneNumber; // 添加phone_number属性以保持兼容性
    this.createdAt = new Date();
  }

  static validate(phoneNumber) {
    // 验证中国大陆手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phoneNumber);
  }
}

// 内存存储（实际项目中应使用数据库）
const users = new Map();

class UserModel {
  static async findByPhone(phoneNumber) {
    for (const user of users.values()) {
      if (user.phoneNumber === phoneNumber) {
        return user;
      }
    }
    return null;
  }

  static async create(phoneNumber) {
    if (!User.validate(phoneNumber)) {
      throw new Error('手机号格式不正确');
    }

    const existingUser = await this.findByPhone(phoneNumber);
    if (existingUser) {
      return existingUser;
    }

    const user = new User(phoneNumber);
    users.set(user.id, user);
    return user;
  }

  static async findById(id) {
    return users.get(id) || null;
  }

  static async getAll() {
    return Array.from(users.values());
  }

  static async clear() {
    users.clear();
  }
}

module.exports = { User, UserModel };