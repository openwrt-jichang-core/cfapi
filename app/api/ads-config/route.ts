import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET/PUT /api/ads-config - 读取/保存广告位配置
export async function GET() {
  try {
    const configs = await prisma.adSlotConfig.findMany({
      orderBy: {
        position: 'asc'
      }
    });

    // 转换为更易用的格式
    const formattedConfigs = {
      top: configs.find(c => c.position === 'top') || { enabled: false, htmlCode: '' },
      sidebar: configs.find(c => c.position === 'sidebar') || { enabled: false, htmlCode: '' },
      bottom: configs.find(c => c.position === 'bottom') || { enabled: false, htmlCode: '' }
    };

    return NextResponse.json(formattedConfigs);
  } catch (error) {
    console.error('Error fetching ad configs:', error);
    return NextResponse.json({ error: 'Failed to fetch ad configs' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { top, sidebar, bottom } = body;

    // 更新或创建每个广告位配置
    const updatePromises = [];
    
    if (top !== undefined) {
      updatePromises.push(
        prisma.adSlotConfig.upsert({
          where: { position: 'top' },
          update: {
            htmlCode: top.htmlCode || '',
            enabled: top.enabled || false
          },
          create: {
            position: 'top',
            htmlCode: top.htmlCode || '',
            enabled: top.enabled || false
          }
        })
      );
    }

    if (sidebar !== undefined) {
      updatePromises.push(
        prisma.adSlotConfig.upsert({
          where: { position: 'sidebar' },
          update: {
            htmlCode: sidebar.htmlCode || '',
            enabled: sidebar.enabled || false
          },
          create: {
            position: 'sidebar',
            htmlCode: sidebar.htmlCode || '',
            enabled: sidebar.enabled || false
          }
        })
      );
    }

    if (bottom !== undefined) {
      updatePromises.push(
        prisma.adSlotConfig.upsert({
          where: { position: 'bottom' },
          update: {
            htmlCode: bottom.htmlCode || '',
            enabled: bottom.enabled || false
          },
          create: {
            position: 'bottom',
            htmlCode: bottom.htmlCode || '',
            enabled: bottom.enabled || false
          }
        })
      );
    }

    await Promise.all(updatePromises);

    return NextResponse.json({ message: 'Ad configs updated successfully' });
  } catch (error) {
    console.error('Error updating ad configs:', error);
    return NextResponse.json({ error: 'Failed to update ad configs' }, { status: 500 });
  }
}