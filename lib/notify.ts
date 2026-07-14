import axios from 'axios';
import { prisma } from '@/lib/prisma';

export async function notifyEvent(action: string, detail: string, success: boolean) {
  // 写入操作日志
  await prisma.operationLog.create({
    data: {
      action,
      detail,
      success,
    },
  });

  // 获取通知配置
  const config = await prisma.notifyConfig.findFirst();
  if (!config?.enabled) return;

  // 发送Telegram通知
  try {
    const message = `**Cloudflare Manager Notification**\n\n` +
      `Action: ${action}\n` +
      `Status: ${success ? '✅ Success' : '❌ Failed'}\n` +
      `Detail: ${detail}\n` +
      `Time: ${new Date().toISOString()}`;

    await axios.post(
      `https://api.telegram.org/bot${config.botToken}/sendMessage`,
      {
        chat_id: config.chatId,
        text: message,
        parse_mode: 'Markdown',
      }
    );
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
  }
}