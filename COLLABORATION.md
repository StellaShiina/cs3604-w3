# 项目协作指南

## 项目概述
这是一个前后端分离的淘贝应用，包含用户认证、验证码登录等功能。

## 项目结构
```
taobei-app/
├── backend/          # 后端 Node.js + Express
│   ├── src/
│   │   ├── models/   # 数据模型
│   │   ├── routes/   # API 路由
│   │   ├── services/ # 业务逻辑
│   │   └── config/   # 配置文件
│   ├── test/         # 后端测试
│   └── data/         # 数据库文件
├── frontend/         # 前端 React + TypeScript + Vite
│   ├── src/
│   │   ├── components/ # React 组件
│   │   ├── pages/      # 页面组件
│   │   ├── services/   # API 服务
│   │   └── utils/      # 工具函数
│   └── test/         # 前端测试
└── .artifacts/       # 接口规范文档
```

## 快速开始

### 环境要求
- Node.js 16+
- npm 或 yarn

### 安装依赖
```bash
# 后端
cd backend
npm install

# 前端
cd frontend
npm install
```

### 运行项目
```bash
# 启动后端服务器 (端口 3000)
cd backend
npm start

# 启动前端开发服务器 (端口 5173)
cd frontend
npm run dev
```

### 运行测试
```bash
# 后端测试
cd backend
npm test

# 前端测试
cd frontend
npm test
```

## 开发规范

### API 接口
- 后端 API 基础路径: `http://localhost:3000/api`
- 接口规范文档: `.artifacts/api_interface.yml`
- 数据模型规范: `.artifacts/data_interface.yml`
- UI 组件规范: `.artifacts/ui_interface.yml`

### 代码风格
- 使用 TypeScript (前端)
- 使用 ES6+ 语法
- 遵循现有的代码结构和命名规范

### 数据库
- 使用 SQLite 数据库
- 数据库文件位于 `backend/data/taobei.db`
- 数据模型定义在 `backend/src/models/`

## 现有功能
- 用户注册/登录
- 手机验证码认证
- JWT Token 认证
- 用户信息管理

## 添加新功能建议

### 1. 后端新功能
1. 在 `backend/src/models/` 添加数据模型
2. 在 `backend/src/services/` 添加业务逻辑
3. 在 `backend/src/routes/` 添加 API 路由
4. 在 `backend/test/` 添加相应测试

### 2. 前端新功能
1. 在 `frontend/src/components/` 添加 React 组件
2. 在 `frontend/src/services/` 添加 API 调用服务
3. 在 `frontend/src/pages/` 添加页面组件
4. 在 `frontend/test/` 添加相应测试

### 3. 数据库变更
- 修改相关的数据模型文件
- 确保数据库迁移的兼容性

## 注意事项
- 请保持现有的代码风格和结构
- 添加新功能时请同时编写测试用例
- 确保前后端接口的一致性
- 遵循 RESTful API 设计原则

## 联系方式
如有问题，请通过课程平台或小组联系方式沟通。