# Cloudflare 多域名聚合管理面板

这是一个基于 Next.js 14 App Router 的多域名管理面板，旨在为 Cloudflare 用户提供一站式管理工具。该面板整合了域名监控、SSL证书管理、Tunnel状态监控、邮件路由控制、广告位配置等功能模块。

## 功能特性

- **全球域名状态网络监控中心**：支持任意域名/IP的Ping延迟或TCP端口连通性检测
- **免费SSL证书多渠道申请与永久保存**：支持Let's Encrypt和ZeroSSL证书申请，私钥/证书链加密存储
- **Cloudflare Tunnel状态实时监控**：实时监控Tunnel连接状态并支持Telegram告警
- **Telegram机器人通知**：所有操作行为均有留痕并即时推送到Telegram
- **免费域名邮箱一键控制**：支持邮件路由开关和转发规则管理
- **共享网页流量变现**：广告位配置注入到公共收件页

## 技术栈

- 框架: Next.js 14 App Router
- 样式: Tailwind CSS
- 状态管理: axios + SWR/自写 hooks
- 数据库: Prisma + PostgreSQL
- 加密: AES-256-GCM 加密后入库
- 鉴权: 所有 `/api/**` 除 `share-email` 公共路由外，统一走中间件校验管理员 Session
- 统一出口: 所有对 Cloudflare 的请求必须经过 `lib/cloudflare.ts` 的 `cfRequest()`

## 目录结构

```
app/
 api/
 monitor/ # 模块1 域名监控
 ssl/ # 模块2 SSL证书
 tunnels/ # 模块3 Tunnel监控
 notify/telegram/ # 模块4 Telegram通知
 email/routing/, email/rules/ # 模块5/8 邮件路由
 share-email/[token]/ # 模块5 公共收件页数据接口
 ads-config/ # 模块6 广告位配置
 zones/[zoneId]/dns/ # 模块7 DNS编辑器
 zones/batch-proxy/ # 模块7 批量云朵
 mail/send/ # 模块9 Mailchannels 发信
 d1/query/ # 模块10 D1
 kv/ # 模块10 KV
 r2/buckets/, r2/objects/ # 模块11 R2
 ai/run/ # 模块12 Workers AI
 spectrum/apps/ # 模块13 四层转发
 redirect-rules/ # 模块14 动态重定向
 cloud-connector/ # 模块15 云连接器
 share-email/[token]/page.tsx # 免登录公共收件网页
 dashboard/... # 各模块前端页面
lib/
 cloudflare.ts # CF API 统一客户端
 crypto.ts # AES 加解密
 notify.ts # 操作/告警 -> Telegram 钩子
 ping.ts # TCP/HTTP 探测
prisma/
 schema.prisma # 数据库模型定义
```

## 环境变量

- `DATABASE_URL`: 数据库连接字符串
- `ENCRYPTION_KEY`: AES-256-GCM 密钥，32字节
- `CF_API_TOKEN`: Cloudflare API Token（需要 Zone/DNS/SSL/Tunnel/Email Routing/Spectrum/D1/R2/Workers AI 相应权限范围）
- `TELEGRAM_BOT_TOKEN`: Telegram Bot Token
- `TELEGRAM_CHAT_ID`: Telegram Chat ID
- `R2_ACCESS_KEY_ID`: R2 S3 兼容 Access Key
- `R2_SECRET_ACCESS_KEY`: R2 S3 兼容 Secret Key

## 开发指南

1. 安装依赖: `npm install`
2. 初始化数据库: `npx prisma migrate dev`
3. 启动开发服务器: `npm run dev`

## 项目结构说明

本项目基于模块化设计，各功能模块独立且可扩展。主要模块包括：

- **域名监控模块**：实现对任意域名/IP的健康检查和历史记录管理
- **SSL证书模块**：支持多种证书颁发机构的证书申请和存储
- **Tunnel监控模块**：实时监控Cloudflare Tunnel状态并提供告警功能
- **邮件路由模块**：管理邮件转发规则和共享收件页
- **广告配置模块**：为共享收件页注入广告位代码
- **DNS编辑器模块**：提供完整的DNS记录编辑功能
- **批量云朵模块**：支持全局批量代理开关操作
- **D1/R2/Workers AI模块**：提供数据库查询、对象存储和AI推理能力

## 安全说明

所有敏感数据（如API Token、私钥等）均使用AES-256-GCM加密后存储。系统要求管理员具备Cloudflare账户权限，以完成各项操作。