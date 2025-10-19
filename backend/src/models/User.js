class User {
  constructor(database) {
    this.db = database.getDb();
  }

  // DB-FindUserByPhone: 根据手机号查找用户记录
  findByPhone(phoneNumber) {
    return new Promise((resolve, reject) => {
      // 验证手机号格式
      if (!phoneNumber || !/^1[3-9]\d{9}$/.test(phoneNumber)) {
        return resolve(null);
      }

      const sql = 'SELECT * FROM users WHERE phone_number = ?';
      this.db.get(sql, [phoneNumber], (err, row) => {
        if (err) {
          reject(err);
        } else {
          if (row) {
            // 转换数据库字段名为测试期望的格式
            resolve({
              id: row.id.toString(),
              phoneNumber: row.phone_number,
              createdAt: row.created_at
            });
          } else {
            resolve(null);
          }
        }
      });
    });
  }

  // DB-CreateUser: 在数据库中创建新用户记录
  create(phoneNumber) {
    return new Promise((resolve, reject) => {
      // 验证手机号格式
      if (!phoneNumber || !/^1[3-9]\d{9}$/.test(phoneNumber)) {
        return reject(new Error('无效的手机号格式'));
      }

      // 首先检查用户是否已存在
      this.findByPhone(phoneNumber).then(existingUser => {
        if (existingUser) {
          return reject(new Error('手机号已注册'));
        }

        const sql = 'INSERT INTO users (phone_number) VALUES (?)';
        this.db.run(sql, [phoneNumber], function(err) {
          if (err) {
            reject(err);
          } else {
            // 返回新创建的用户信息，格式与测试期望一致
            resolve({
              id: this.lastID.toString(),
              phoneNumber: phoneNumber,
              createdAt: new Date().toISOString()
            });
          }
        });
      }).catch(reject);
    });
  }
}

module.exports = User;