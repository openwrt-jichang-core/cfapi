import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/mail/send - 发送邮件
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { from, to, subject, html } = body;

    if (!from || !to || !subject || !html) {
      return NextResponse.json({ error: 'From, to, subject and html are required' }, { status: 400 });
    }

    // 验证发件域名是否为Cloudflare托管域
    // 这里我们简单模拟验证过程
    const isValidDomain = await validateDomain(from);
    
    if (!isValidDomain) {
      return NextResponse.json({ error: 'Sender domain must be a Cloudflare managed domain' }, { status: 400 });
    }

    // 模拟邮件发送（实际应用中需要调用Mailchannels API）
    // 实际实现中应该：
    // 1. 调用Mailchannels API: POST https://api.mailchannels.net/tx/v1/send
    // 2. 验证SPF/DKIM记录配置
    // 3. 发送邮件
    
    const mockResponse = {
      messageId: `msg-${Date.now()}`,
      status: 'sent',
      from: from,
      to: to,
      subject: subject
    };

    return NextResponse.json(mockResponse);
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}

// 验证域名是否为Cloudflare托管域的模拟函数
async function validateDomain(email: string): Promise<boolean> {
  // 提取域名部分
  const domain = email.split('@')[1];
  
  // 检查是否为已知的Cloudflare托管域
  const zones = await prisma.zone.findMany({
    select: { name: true }
  });
  
  return zones.some(zone => zone.name === domain);
}