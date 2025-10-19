class VerificationCode {
  constructor(database) {
    this.db = database.getDb();
  }

  // DB-SaveVerificationCode: 保存验证码到数据库
  save(phoneNumber, code) {
    return new Promise((resolve, reject) => {
      console.log('验证码模型 - 保存验证码:', { phoneNumber, code });
      
      // 验证输入参数
      if (!phoneNumber || !/^1[3-9]\d{9}$/.test(phoneNumber)) {
        console.log('验证码模型 - 手机号验证失败');
        return resolve(false);
      }
      if (!code || !/^\d{6}$/.test(code)) {
        console.log('验证码模型 - 验证码格式验证失败');
        return resolve(false);
      }

      // 设置验证码过期时间（5分钟后）
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      console.log('验证码模型 - 过期时间:', expiresAt);

      // 只删除该手机号的未使用验证码，保留已使用的验证码记录
      const deleteSql = 'DELETE FROM verification_codes WHERE phone_number = ? AND used = FALSE';
      this.db.run(deleteSql, [phoneNumber], (err) => {
        if (err) {
          console.log('验证码模型 - 删除旧验证码失败:', err);
          return reject(err);
        }

        console.log('验证码模型 - 旧的未使用验证码已删除');

        // 插入新验证码
        const insertSql = 'INSERT INTO verification_codes (phone_number, code, expires_at) VALUES (?, ?, ?)';
        this.db.run(insertSql, [phoneNumber, code, expiresAt], function(err) {
          if (err) {
            console.log('验证码模型 - 插入新验证码失败:', err);
            reject(err);
          } else {
            console.log('验证码模型 - 验证码保存成功, ID:', this.lastID);
            resolve(true);
          }
        });
      });
    });
  }

  // DB-VerifyCode: 验证手机号对应的验证码是否正确且未过期
  verify(phoneNumber, code) {
    return new Promise((resolve, reject) => {
      console.log('验证码模型 - 验证验证码:', { phoneNumber, code });
      
      // 验证输入参数
      if (!phoneNumber || !/^1[3-9]\d{9}$/.test(phoneNumber)) {
        console.log('验证码模型 - 手机号格式验证失败');
        return resolve(false);
      }
      if (!code || !/^\d{6}$/.test(code)) {
        console.log('验证码模型 - 验证码格式验证失败');
        return resolve(false);
      }

      const sql = `
        SELECT * FROM verification_codes 
        WHERE phone_number = ? AND code = ? AND used = FALSE AND expires_at > datetime('now')
        ORDER BY created_at DESC 
        LIMIT 1
      `;

      console.log('验证码模型 - 查询SQL:', sql);
      console.log('验证码模型 - 查询参数:', [phoneNumber, code]);
      
      this.db.get(sql, [phoneNumber, code], (err, row) => {
        if (err) {
          console.log('验证码模型 - 查询验证码失败:', err);
          reject(err);
        } else if (row) {
          console.log('验证码模型 - 找到有效验证码:', row);
          // 标记验证码为已使用
          const updateSql = 'UPDATE verification_codes SET used = TRUE WHERE id = ?';
          this.db.run(updateSql, [row.id], (updateErr) => {
            if (updateErr) {
              console.log('验证码模型 - 标记验证码已使用失败:', updateErr);
              reject(updateErr);
            } else {
              console.log('验证码模型 - 验证码验证成功');
              resolve(true);
            }
          });
        } else {
          console.log('验证码模型 - 未找到有效验证码');
          // 查询所有相关验证码以调试
          const debugSql = 'SELECT * FROM verification_codes WHERE phone_number = ? ORDER BY created_at DESC';
          this.db.all(debugSql, [phoneNumber], (debugErr, debugRows) => {
            if (!debugErr) {
              console.log('验证码模型 - 该手机号的所有验证码:', debugRows);
            }
            resolve(false);
          });
        }
      });
    });
  }

  // 生成6位数字验证码
  generateCode() {
    // 在测试环境中，对于随机性测试使用真正的随机验证码
    if (process.env.NODE_ENV === 'test' && !process.env.TEST_RANDOM_CODE) {
      return '123456';
    }
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}

module.exports = VerificationCode;