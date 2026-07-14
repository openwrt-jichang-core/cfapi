#!/bin/bash

# Cloudflare Multi-Domain Manager 部署脚本
# 适用于Coolify或其他Linux服务器环境

set -e  # 遇到错误时退出

echo "🚀 开始部署 Cloudflare Multi-Domain Manager"

# 检查必要工具
echo "🔍 检查必要工具..."
command -v git >/dev/null 2>&1 || { echo >&2 "Git未安装"; exit 1; }
command -v node >/dev/null 2>&1 || { echo >&2 "Node.js未安装"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo >&2 "npm未安装"; exit 1; }

# 创建项目目录
echo "📁 创建项目目录..."
mkdir -p /opt/cloudflare-manager
cd /opt/cloudflare-manager

# 检查是否已存在代码
if [ -d ".git" ]; then
    echo "🔄 发现现有代码，执行更新..."
    git pull origin main
else
    echo "📋 克隆代码仓库..."
    # 这里应该使用您的实际仓库地址
    git clone . .
fi

# 安装依赖
echo "📦 安装Node.js依赖..."
npm install --production

# 创建环境变量文件
echo "⚙️  创建环境变量配置..."
cat > .env << EOF
DATABASE_URL=postgresql://cf_manager:password@localhost:5432/cf_manager_db?schema=public
ENCRYPTION_KEY=$(openssl rand -hex 32)
CF_API_TOKEN=your-cloudflare-api-token-here
TELEGRAM_BOT_TOKEN=your-telegram-bot-token-here
TELEGRAM_CHAT_ID=your-telegram-chat-id-here
R2_ACCESS_KEY_ID=your-r2-access-key-here
R2_SECRET_ACCESS_KEY=your-r2-secret-key-here
EOF

# 初始化数据库
echo "🗄️  初始化数据库..."
npx prisma migrate dev --name init

# 构建应用
echo "🏗️  构建Next.js应用..."
npm run build

# 创建systemd服务文件
echo "🔧 创建systemd服务..."
cat > /etc/systemd/system/cloudflare-manager.service << EOF
[Unit]
Description=Cloudflare Multi-Domain Manager
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/cloudflare-manager
EnvironmentFile=/opt/cloudflare-manager/.env
ExecStart=npm start
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# 启用并启动服务
echo "🚀 启动服务..."
systemctl daemon-reload
systemctl enable cloudflare-manager
systemctl start cloudflare-manager

echo "✅ 部署完成！"
echo "🔍 服务状态检查："
systemctl status cloudflare-manager --no-pager

echo ""
echo "📋 部署信息："
echo "- 项目路径: /opt/cloudflare-manager"
echo "- 端口: 3000"
echo "- 数据库: PostgreSQL (cf_manager_db)"
echo "- 日志查看: journalctl -u cloudflare-manager -f"
echo ""
echo "🔧 配置说明:"
echo "请编辑 /opt/cloudflare-manager/.env 文件配置您的实际参数"