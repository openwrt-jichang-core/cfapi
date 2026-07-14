import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cfRequest } from '@/lib/cloudflare';
import { notifyEvent } from '@/lib/notify';

// PATCH /api/email/routing - 激活/关闭邮箱功能
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { zoneId, enabled } = body;

    if (!zoneId) {
      return NextResponse.json({ error: 'Zone ID is required' }, { status: 400 });
    }

    // 更新邮件路由状态
    const updatedZone = await prisma.zone.update({
      where: { id: zoneId },
      data: {
        emailRoutingEnabled: enabled
      }
    });

    // 记录操作日志并通知
    await notifyEvent('email.routing.toggle', `Email routing ${enabled ? 'enabled' : 'disabled'} for zone ${zoneId}`, true);

    return NextResponse.json(updatedZone);
  } catch (error) {
    console.error('Error updating email routing:', error);
    return NextResponse.json({ error: 'Failed to update email routing' }, { status: 500 });
  }
}