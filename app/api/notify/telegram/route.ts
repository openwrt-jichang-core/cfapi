import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import axios from 'axios';

// GET/PUT /api/notify/telegram/config - 读取/保存 Telegram 配置
export async function GET() {
  try {
    const config = await prisma.notifyConfig.findFirst();
    
    if (!config) {
      return NextResponse.json({ 
        botToken: '',
        chatId: '',
        enabled: false
      });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error fetching Telegram config:', error);
    return NextResponse.json({ error: 'Failed to fetch Telegram config' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { botToken, chatId, enabled } = body;

    // 更新或创建配置
    let config = await prisma.notifyConfig.findFirst();
    
    if (config) {
      config = await prisma.notifyConfig.update({
        where: { id: config.id },
        data: {
          botToken,
          chatId,
          enabled
        }
      });
    } else {
      config = await prisma.notifyConfig.create({
        data: {
          botToken,
          chatId,
          enabled
        }
      });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error updating Telegram config:', error);
    return NextResponse.json({ error: 'Failed to update Telegram config' }, { status: 500 });
  }
}

// POST /api/notify/telegram/test - 发送测试消息
export async function POST_TEST(request: NextRequest) {
  try {
    const config = await prisma.notifyConfig.findFirst();
    
    if (!config || !config.enabled) {
      return NextResponse.json({ error: 'Telegram notification is not enabled' }, { status: 400 });
    }

    // 发送测试消息
    const message = 'Cloudflare Manager Test Notification';
    
    await axios.post(
      `https://api.telegram.org/bot${config.botToken}/sendMessage`,
      {
        chat_id: config.chatId,
        text: message,
      }
    );

    return NextResponse.json({ message: 'Test notification sent successfully' });
  } catch (error) {
    console.error('Error sending test notification:', error);
    return NextResponse.json({ error: 'Failed to send test notification' }, { status: 500 });
  }
}