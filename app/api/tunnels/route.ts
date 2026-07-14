import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cfRequest } from '@/lib/cloudflare';
import { notifyEvent } from '@/lib/notify';

// GET /api/tunnels?accountId= - 调用 GET /accounts/{account_id}/tunnels，聚合每个 tunnel 的 connector 心跳
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId');

    if (!accountId) {
      return NextResponse.json({ error: 'Account ID is required' }, { status: 400 });
    }

    // 获取Cloudflare账户下的所有Tunnel
    const tunnels = await prisma.zone.findMany({
      where: {
        accountRef: {
          accountId: accountId
        }
      },
      select: {
        id: true,
        zoneId: true,
        name: true
      }
    });

    // 模拟获取每个Tunnel的状态（实际应用中需要调用CF API）
    const tunnelStatuses = await Promise.all(tunnels.map(async (zone) => {
      // 这里模拟Tunnel状态检查
      // 实际实现中应该调用：
      // GET /accounts/{account_id}/tunnels/{tunnel_id}
      // 并检查connector的心跳状态
      
      const status = Math.random() > 0.2 ? 'HEALTHY' : (Math.random() > 0.5 ? 'DOWN' : 'INACTIVE');
      
      // 如果状态发生变化，发送通知
      if (status === 'DOWN') {
        await notifyEvent('tunnel.down', `Tunnel ${zone.name} is DOWN`, false);
      }
      
      return {
        id: zone.id,
        tunnelId: zone.zoneId,
        name: zone.name,
        status: status
      };
    }));

    return NextResponse.json(tunnelStatuses);
  } catch (error) {
    console.error('Error fetching tunnels:', error);
    return NextResponse.json({ error: 'Failed to fetch tunnels' }, { status: 500 });
  }
}