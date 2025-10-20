# 淘贝应用 (Taobei App)

一个基于 React + Node.js 的前后端分离应用，提供用户认证和管理功能。

## 功能特性

- 📱 手机号验证码登录/注册
- 🔐 JWT Token 认证
- 👤 用户信息管理
- 🎨 现代化 UI 设计
- ✅ 完整的测试覆盖

## 技术栈

### 前端
- React 18
- TypeScript
- Vite
- CSS3

### 后端
- Node.js
- Express.js
- SQLite
- JWT

## 快速开始

### 环境要求
- Node.js 16.0+
- npm 8.0+

### 安装与运行

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd taobei-app
   ```

2. **安装依赖**
   ```bash
   # 后端依赖
   cd backend
   npm install
   
   # 前端依赖
   cd ../frontend
   npm install
   ```

3. **启动服务**
   ```bash
   # 启动后端服务器 (终端1)
   cd backend
   npm start
   
   # 启动前端开发服务器 (终端2)
   cd frontend
   npm run dev
   ```

4. **访问应用**
   - 前端: http://localhost:5173
   - 后端 API: http://localhost:3000/api

## 项目结构

```
taobei-app/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # API 路由
│   │   ├── services/       # 业务逻辑
│   │   └── config/         # 配置文件
│   ├── test/               # 后端测试
│   └── data/               # 数据库文件
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── components/     # React 组件
│   │   ├── pages/          # 页面组件
│   │   ├── services/       # API 服务
│   │   └── utils/          # 工具函数
│   └── test/               # 前端测试
├── .artifacts/             # 接口规范文档
└── docs/                   # 项目文档
```

## API 文档

主要 API 端点：

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/send-verification-code` - 发送注册验证码
- `POST /api/auth/send-login-verification-code` - 发送登录验证码

详细的 API 规范请查看 `.artifacts/api_interface.yml`

## 测试

```bash
# 运行后端测试
cd backend
npm test

# 运行前端测试
cd frontend
npm test
```

## 开发指南

### 代码规范
- 使用 TypeScript 进行类型检查
- 遵循 ESLint 代码规范
- 组件使用函数式组件 + Hooks
- API 使用 RESTful 设计

### 提交规范
- feat: 新功能
- fix: 修复问题
- docs: 文档更新
- style: 代码格式调整
- refactor: 代码重构
- test: 测试相关

## 课程协作

本项目为 CS3604 课程项目，支持小组间协作开发。

协作指南请参考: [COLLABORATION.md](./COLLABORATION.md)

## 许可证

本项目仅用于教育目的。