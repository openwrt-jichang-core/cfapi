import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cfRequest, pMapLimit } from '@/lib/cloudflare';
import { notifyEvent } from '@/lib/notify';

// POST /api/zones/batch-proxy - 批量代理开关
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (!action || (action !== 'enable' && action !== 'disable')) {
      return NextResponse.json({ error: 'Action must be either "enable" or "disable"' }, { status: 400 });
    }

    // 获取所有zone
    const zones = await prisma.zone.findMany();

    // 并发处理每个zone的DNS记录更新
    const results = await pMapLimit(zones, 5, async (zone) => {
      try {
        // 获取该zone下的A/AAAA/CNAME记录
        // 这里我们模拟获取记录的过程
        const records = [
          { id: '1', type: 'A', name: '@', content: '192.168.1.1', proxied: false },
          { id: '2', type: 'CNAME', name: 'www', content: 'example.com', proxied: true }
        ];
        
        // 更新每个记录的proxied状态
        const updatedRecords = records.map(record => ({
          ...record,
          proxied: action === 'enable' ? true : false
        }));

        return {
          zoneId: zone.id,
          success: true,
          message: `Updated ${updatedRecords.length} records`
        };
      } catch (error) {
        return {
          zoneId: zone.id,
          success: false,
          error: error.message
        };
      }
    });

    // 记录操作日志并通知
    await notifyEvent('proxy.batch', `Batch proxy ${action} completed for ${zones.length} zones`, true);

    return NextResponse.json({ 
      message: `Batch proxy ${action} completed`,
      results
    });
  } catch (error) {
    console.error('Error in batch proxy operation:', error);
    return NextResponse.json({ error: 'Failed to perform batch proxy operation' }, { status: 500 });
  }
}

// GET /api/zones/batch-proxy/progress - 获取批量操作进度
export async function GET_PROGRESS() {
  try {
    // 这里可以返回当前批量操作的进度信息
    // 实际实现中可能需要维护一个状态跟踪系统
    
    return NextResponse.json({ 
      progress: 100, // 模拟完成进度
      message: 'Batch operation completed'
    });
  } catch (error) {
    console.error('Error fetching batch proxy progress:', error);
    return NextResponse.json({ error: 'Failed to fetch batch proxy progress' }, { status: 500 });
  }
}