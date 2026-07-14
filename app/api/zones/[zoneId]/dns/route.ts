import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cfRequest } from '@/lib/cloudflare';
import { notifyEvent } from '@/lib/notify';

// GET /api/zones/[zoneId]/dns - 获取DNS记录
export async function GET(request: NextRequest, { params }: { params: { zoneId: string } }) {
  try {
    if (!params.zoneId) {
      return NextResponse.json({ error: 'Zone ID is required' }, { status: 400 });
    }

    // 获取DNS记录
    const dnsRecords = await prisma.zone.findUnique({
      where: { id: params.zoneId },
      select: {
        name: true
      }
    });

    if (!dnsRecords) {
      return NextResponse.json({ error: 'Zone not found' }, { status: 404 });
    }

    // 模拟获取DNS记录（实际应用中需要调用CF API）
    const records = [
      {
        id: '1',
        type: 'A',
        name: '@',
        content: '192.168.1.1',
        proxied: false,
        ttl: 300
      },
      {
        id: '2',
        type: 'CNAME',
        name: 'www',
        content: 'example.com',
        proxied: true,
        ttl: 300
      }
    ];

    return NextResponse.json(records);
  } catch (error) {
    console.error('Error fetching DNS records:', error);
    return NextResponse.json({ error: 'Failed to fetch DNS records' }, { status: 500 });
  }
}

// POST /api/zones/[zoneId]/dns - 创建DNS记录
export async function POST(request: NextRequest, { params }: { params: { zoneId: string } }) {
  try {
    const body = await request.json();
    const { type, name, content, proxied, ttl } = body;

    if (!params.zoneId || !type || !name || !content) {
      return NextResponse.json({ error: 'Zone ID, type, name and content are required' }, { status: 400 });
    }

    // 创建DNS记录（模拟）
    const newRecord = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      name,
      content,
      proxied: proxied || false,
      ttl: ttl || 300
    };

    // 记录操作日志并通知
    await notifyEvent('dns.create', `Created DNS record ${type} ${name}`, true);

    return NextResponse.json(newRecord);
  } catch (error) {
    console.error('Error creating DNS record:', error);
    return NextResponse.json({ error: 'Failed to create DNS record' }, { status: 500 });
  }
}

// PUT /api/zones/[zoneId]/dns/[recordId] - 更新DNS记录
export async function PUT(request: NextRequest, { params }: { params: { zoneId: string; recordId: string } }) {
  try {
    const body = await request.json();
    const { type, name, content, proxied, ttl } = body;

    if (!params.zoneId || !params.recordId || !type || !name || !content) {
      return NextResponse.json({ error: 'Zone ID, record ID, type, name and content are required' }, { status: 400 });
    }

    // 更新DNS记录（模拟）
    const updatedRecord = {
      id: params.recordId,
      type,
      name,
      content,
      proxied: proxied || false,
      ttl: ttl || 300
    };

    // 记录操作日志并通知
    await notifyEvent('dns.update', `Updated DNS record ${type} ${name}`, true);

    return NextResponse.json(updatedRecord);
  } catch (error) {
    console.error('Error updating DNS record:', error);
    return NextResponse.json({ error: 'Failed to update DNS record' }, { status: 500 });
  }
}

// DELETE /api/zones/[zoneId]/dns/[recordId] - 删除DNS记录
export async function DELETE(request: NextRequest, { params }: { params: { zoneId: string; recordId: string } }) {
  try {
    if (!params.zoneId || !params.recordId) {
      return NextResponse.json({ error: 'Zone ID and record ID are required' }, { status: 400 });
    }

    // 删除DNS记录（模拟）
    // 记录操作日志并通知
    await notifyEvent('dns.delete', `Deleted DNS record ${params.recordId}`, true);

    return NextResponse.json({ message: 'DNS record deleted successfully' });
  } catch (error) {
    console.error('Error deleting DNS record:', error);
    return NextResponse.json({ error: 'Failed to delete DNS record' }, { status: 500 });
  }
}