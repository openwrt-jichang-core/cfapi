# Cloudflare Multi-Domain Manager 部署指南

## 环境要求

- Node.js 18+
- PostgreSQL 15+
- Docker (可选，用于容器化部署)
- Coolify 或其他Docker管理平台

## 快速部署

### 方法一：使用一键部署脚本

```bash
# 下载并运行部署脚本
curl -O https://raw.githubusercontent.com/your-repo/cloudflare-manager/main/deploy.sh
chmod +x deploy.sh
./deploy.sh
```

### 方法二：手动部署

1. **克隆代码**
```bash
git clone [您的仓库地址]
cd cloudflare-manager
```

2. **安装依赖**
```bash
npm install
```

3. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，填入您的实际配置
```

4. **初始化数据库**
```bash
npx prisma migrate dev
```

5. **构建应用**
```bash
npm run build
```

6. **启动服务**
```bash
npm start
```

## Docker部署

### 使用Dockerfile构建

```bash
# 构建镜像
docker build -t cloudflare-manager .

# 运行容器
docker run -d \
  --name cloudflare-manager \
  -p 3000:3000 \
  --env-file .env \
  cloudflare-manager
```

### 使用docker-compose

```bash
# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

## Coolify部署步骤

1. **在Coolify中创建新应用**
2. **选择Git仓库源**，输入您的代码仓库地址
3. **添加环境变量**：
   ```
   DATABASE_URL=postgresql://user:password@db-host:5432/cf_manager_db?schema=public
   ENCRYPTION_KEY=your-32-byte-hex-key
   CF_API_TOKEN=your-cloudflare-api-token
   TELEGRAM_BOT_TOKEN=your-telegram-bot-token
   TELEGRAM_CHAT_ID=your-telegram-chat-id
   R2_ACCESS_KEY_ID=your-r2-access-key
   R2_SECRET_ACCESS_KEY=your-r2-secret-key
   ```

4. **配置数据库服务**（在Coolify中添加PostgreSQL服务）
5. **部署应用**

## 配置说明

### 环境变量

| 变量名 | 说明 |
|--------|------|
| DATABASE_URL | PostgreSQL数据库连接字符串 |
| ENCRYPTION_KEY | AES-256-GCM加密密钥（32字节十六进制） |
| CF_API_TOKEN | Cloudflare API Token |
| TELEGRAM_BOT_TOKEN | Telegram Bot Token |
| TELEGRAM_CHAT_ID | Telegram Chat ID |
| R2_ACCESS_KEY_ID | R2 S3兼容Access Key |
| R2_SECRET_ACCESS_KEY | R2 S3兼容Secret Key |

## 服务管理

### 启动服务
```bash
systemctl start cloudflare-manager
```

### 停止服务
```bash
systemctl stop cloudflare-manager
```

### 查看状态
```bash
systemctl status cloudflare-manager
```

### 查看日志
```bash
journalctl -u cloudflare-manager -f
```

## 默认端口

- 应用端口: 3000

## 安全建议

1. **保护环境变量**：不要将敏感信息提交到代码仓库
2. **限制数据库访问**：只允许必要的IP访问数据库
3. **启用HTTPS**：生产环境中务必使用HTTPS
4. **定期更新**：及时更新依赖和系统组件

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查DATABASE_URL格式是否正确
   - 确认数据库服务正在运行

2. **端口占用**
   - 使用`netstat -tulpn | grep 3000`检查端口使用情况

3. **权限问题**
   - 确保应用有读写文件系统的权限

### 查看日志
```bash
# 查看应用日志
journalctl -u cloudflare-manager -f

# 查看Docker容器日志
docker logs -f cloudflare-manager
```

## 项目结构

```
.
├── app/                 # Next.js页面和API路由
├── lib/                 # 工具库文件
├── prisma/              # 数据库模型和迁移文件
├── public/              # 静态资源
├── styles/              # 样式文件
├── .env                 # 环境变量配置
├── Dockerfile           # Docker镜像构建文件
├── docker-compose.yml   # 多容器部署配置
├── package.json         # 依赖和脚本配置
└── README.md            # 项目说明文档
```