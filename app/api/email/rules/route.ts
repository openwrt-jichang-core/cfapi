import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cfRequest } from '@/lib/cloudflare';
import { notifyEvent } from '@/lib/notify';

// GET /api/email/rules - 获取所有邮件规则
export async function GET(request: NextRequest) {
  try {
    const rules = await prisma.emailRule.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(rules);
  } catch (error) {
    console.error('Error fetching email rules:', error);
    return NextResponse.json({ error: 'Failed to fetch email rules' }, { status: 500 });
  }
}

// POST /api/email/rules - 创建邮件规则
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { zoneId, alias, actionType, target } = body;

    if (!zoneId || !alias || !actionType || !target) {
      return NextResponse.json({ error: 'Zone ID, alias, action type and target are required' }, { status: 400 });
    }

    const rule = await prisma.emailRule.create({
      data: {
        zoneId,
        alias,
        actionType,
        target,
        enabled: true
      }
    });

    // 记录操作日志并通知
    await notifyEvent('email.rule.create', `Created email rule for alias ${alias}`, true);

    return NextResponse.json(rule);
  } catch (error) {
    console.error('Error creating email rule:', error);
    return NextResponse.json({ error: 'Failed to create email rule' }, { status: 500 });
  }
}

// PUT /api/email/rules/[id] - 更新邮件规则
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { zoneId, alias, actionType, target, enabled } = body;

    if (!zoneId || !alias || !actionType || !target) {
      return NextResponse.json({ error: 'Zone ID, alias, action type and target are required' }, { status: 400 });
    }

    const rule = await prisma.emailRule.update({
      where: { id: params.id },
      data: {
        zoneId,
        alias,
        actionType,
        target,
        enabled
      }
    });

    // 记录操作日志并通知
    await notifyEvent('email.rule.update', `Updated email rule ${params.id}`, true);

    return NextResponse.json(rule);
  } catch (error) {
    console.error('Error updating email rule:', error);
    return NextResponse.json({ error: 'Failed to update email rule' }, { status: 500 });
  }
}

// DELETE /api/email/rules/[id] - 删除邮件规则
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.emailRule.delete({
      where: { id: params.id }
    });

    // 记录操作日志并通知
    await notifyEvent('email.rule.delete', `Deleted email rule ${params.id}`, true);

    return NextResponse.json({ message: 'Email rule deleted successfully' });
  } catch (error) {
    console.error('Error deleting email rule:', error);
    return NextResponse.json({ error: 'Failed to delete email rule' }, { status: 500 });
  }
}