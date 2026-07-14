import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cfRequest } from '@/lib/cloudflare';
import { decrypt } from '@/lib/crypto';
import { notifyEvent } from '@/lib/notify';

// GET /api/monitor - 列出所有监控项及最近状态
export async function GET() {
  try {
    const monitors = await prisma.monitor.findMany({
      include: {
        logs: {
          orderBy: {
            checkedAt: 'desc'
          },
          take: 1
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // 处理监控项的最新状态
    const monitorsWithStatus = monitors.map(monitor => {
      const latestLog = monitor.logs[0];
      return {
        id: monitor.id,
        host: monitor.host,
        type: monitor.type,
        port: monitor.port,
        intervalSec: monitor.intervalSec,
        enabled: monitor.enabled,
        status: latestLog ? (latestLog.ok ? 'UP' : 'DOWN') : 'UNKNOWN',
        lastChecked: latestLog?.checkedAt || null,
        latencyMs: latestLog?.latencyMs || null,
        errorMsg: latestLog?.errorMsg || null
      };
    });

    return NextResponse.json(monitorsWithStatus);
  } catch (error) {
    console.error('Error fetching monitors:', error);
    return NextResponse.json({ error: 'Failed to fetch monitors' }, { status: 500 });
  }
}

// POST /api/monitor - 新增监控项
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { host, type, port, intervalSec } = body;

    if (!host || !type || (type === 'tcp' && !port)) {
      return NextResponse.json({ error: 'Host, type and port are required' }, { status: 400 });
    }

    const monitor = await prisma.monitor.create({
      data: {
        host,
        type,
        port: type === 'tcp' ? port : null,
        intervalSec: intervalSec || 60,
        enabled: true
      }
    });

    // 记录操作日志并通知
    await notifyEvent('monitor.create', `Created monitor for ${host}`, true);

    return NextResponse.json(monitor);
  } catch (error) {
    console.error('Error creating monitor:', error);
    return NextResponse.json({ error: 'Failed to create monitor' }, { status: 500 });
  }
}

// PATCH /api/monitor/[id] - 编辑/启停监控项
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { enabled, intervalSec } = body;

    const monitor = await prisma.monitor.update({
      where: { id: params.id },
      data: {
        enabled,
        intervalSec
      }
    });

    // 记录操作日志并通知
    await notifyEvent('monitor.update', `Updated monitor ${params.id}`, true);

    return NextResponse.json(monitor);
  } catch (error) {
    console.error('Error updating monitor:', error);
    return NextResponse.json({ error: 'Failed to update monitor' }, { status: 500 });
  }
}

// DELETE /api/monitor/[id] - 删除监控项
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.monitor.delete({
      where: { id: params.id }
    });

    // 记录操作日志并通知
    await notifyEvent('monitor.delete', `Deleted monitor ${params.id}`, true);

    return NextResponse.json({ message: 'Monitor deleted successfully' });
  } catch (error) {
    console.error('Error deleting monitor:', error);
    return NextResponse.json({ error: 'Failed to delete monitor' }, { status: 500 });
  }
}

// GET /api/monitor/[id]/history?range=60d - 获取历史记录
export async function GET_HISTORY(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '60d';
    
    // 计算起始时间
    let days = 60;
    if (range.endsWith('d')) {
      days = parseInt(range.slice(0, -1));
    }
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const history = await prisma.monitorLog.findMany({
      where: {
        monitorId: params.id,
        checkedAt: {
          gte: startDate
        }
      },
      orderBy: {
        checkedAt: 'asc'
      }
    });

    return NextResponse.json(history);
  } catch (error) {
    console.error('Error fetching monitor history:', error);
    return NextResponse.json({ error: 'Failed to fetch monitor history' }, { status: 500 });
  }
}

// POST /api/monitor/cron - 定时任务入口
export async function POST_CRON() {
  try {
    // 获取所有启用的监控项
    const monitors = await prisma.monitor.findMany({
      where: {
        enabled: true
      }
    });

    // 执行每个监控项的检查
    for (const monitor of monitors) {
      try {
        let ok = false;
        let latencyMs: number | null = null;
        let errorMsg: string | null = null;

        if (monitor.type === 'ping') {
          // 对于ping类型，使用TCP连接方式模拟
          const start = Date.now();
          try {
            // 使用HTTP HEAD请求来模拟ping
            const response = await fetch(`http://${monitor.host}`, { 
              method: 'HEAD', 
              timeout: 5000 
            });
            ok = response.ok;
            latencyMs = Date.now() - start;
          } catch (error) {
            errorMsg = error.message;
          }
        } else if (monitor.type === 'tcp') {
          // TCP端口检查
          const start = Date.now();
          try {
            // 使用TCP连接检查
            const response = await fetch(`http://${monitor.host}:${monitor.port}`, { 
              method: 'HEAD', 
              timeout: 5000 
            });
            ok = response.ok;
            latencyMs = Date.now() - start;
          } catch (error) {
            errorMsg = error.message;
          }
        }

        // 记录日志
        await prisma.monitorLog.create({
          data: {
            monitorId: monitor.id,
            ok,
            latencyMs,
            errorMsg
          }
        });
      } catch (error) {
        console.error(`Error checking monitor ${monitor.id}:`, error);
        // 即使单个监控失败也不影响其他监控项的执行
      }
    }

    // 清理超过2个月的历史记录
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setDate(twoMonthsAgo.getDate() - 60);
    
    await prisma.monitorLog.deleteMany({
      where: {
        checkedAt: {
          lt: twoMonthsAgo
        }
      }
    });

    return NextResponse.json({ message: 'Monitor checks completed' });
  } catch (error) {
    console.error('Error in monitor cron job:', error);
    return NextResponse.json({ error: 'Failed to run monitor cron job' }, { status: 500 });
  }
}