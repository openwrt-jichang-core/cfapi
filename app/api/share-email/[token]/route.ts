import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/share-email/[token]/emails - 获取共享收件箱中的邮件
export async function GET(request: NextRequest, { params }: { params: { token: string } }) {
  try {
    if (!params.token) {
      return NextResponse.json({ error: 'Token is required' }, { status: 400 });
    }

    // 验证token并获取共享收件箱
    const inbox = await prisma.sharedInbox.findUnique({
      where: { token: params.token },
      include: {
        emails: {
          orderBy: {
            receivedAt: 'desc'
          },
          take: 50 // 限制返回邮件数量
        }
      }
    });

    if (!inbox) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 404 });
    }

    // 返回邮件列表
    return NextResponse.json({
      inboxId: inbox.id,
      label: inbox.label,
      emails: inbox.emails.map(email => ({
        id: email.id,
        fromAddr: email.fromAddr,
        toAddr: email.toAddr,
        subject: email.subject,
        bodyText: email.bodyText,
        bodyHtml: email.bodyHtml,
        receivedAt: email.receivedAt
      }))
    });
  } catch (error) {
    console.error('Error fetching shared inbox emails:', error);
    return NextResponse.json({ error: 'Failed to fetch shared inbox emails' }, { status: 500 });
  }
}