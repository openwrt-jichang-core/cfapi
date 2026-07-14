import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET/POST/PUT/DELETE /api/spectrum/apps - 管理Spectrum应用
export async function GET() {
  try {
    // 模拟获取Spectrum应用列表
    // 实际应用中需要调用Cloudflare Spectrum API
    
    const mockApps = [
      {
        id: 'app-1',
        name: 'TCP Service',
        domain: 'example.com',
        protocol: 'tcp/25565',
        origin: 'tcp://1.2.3.4:25565',
        ipFirewall: true,
        proxyProtocol: 'off'
      },
      {
        id: 'app-2',
        name: 'UDP Service',
        domain: 'game.example.com',
        protocol: 'udp/3074',
        origin: 'udp://5.6.7.8:3074',
        ipFirewall: false,
        proxyProtocol: 'off'
      }
    ];

    return NextResponse.json(mockApps);
  } catch (error) {
    console.error('Error fetching Spectrum apps:', error);
    return NextResponse.json({ error: 'Failed to fetch Spectrum apps' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, domain, protocol, origin, ipFirewall, proxyProtocol } = body;

    if (!name || !domain || !protocol || !origin) {
      return NextResponse.json({ error: 'Name, domain, protocol and origin are required' }, { status: 400 });
    }

    // 模拟创建Spectrum应用
    // 实际应用中需要调用Cloudflare Spectrum API
    
    const newApp = {
      id: `app-${Date.now()}`,
      name,
      domain,
      protocol,
      origin,
      ipFirewall: ipFirewall || false,
      proxyProtocol: proxyProtocol || 'off'
    };

    return NextResponse.json(newApp);
  } catch (error) {
    console.error('Error creating Spectrum app:', error);
    return NextResponse.json({ error: 'Failed to create Spectrum app' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { name, domain, protocol, origin, ipFirewall, proxyProtocol } = body;

    if (!name || !domain || !protocol || !origin) {
      return NextResponse.json({ error: 'Name, domain, protocol and origin are required' }, { status: 400 });
    }

    // 模拟更新Spectrum应用
    // 实际应用中需要调用Cloudflare Spectrum API
    
    const updatedApp = {
      id: params.id,
      name,
      domain,
      protocol,
      origin,
      ipFirewall: ipFirewall || false,
      proxyProtocol: proxyProtocol || 'off'
    };

    return NextResponse.json(updatedApp);
  } catch (error) {
    console.error('Error updating Spectrum app:', error);
    return NextResponse.json({ error: 'Failed to update Spectrum app' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!params.id) {
      return NextResponse.json({ error: 'App ID is required' }, { status: 400 });
    }

    // 模拟删除Spectrum应用
    // 实际应用中需要调用Cloudflare Spectrum API
    
    return NextResponse.json({ message: `Spectrum app ${params.id} deleted successfully` });
  } catch (error) {
    console.error('Error deleting Spectrum app:', error);
    return NextResponse.json({ error: 'Failed to delete Spectrum app' }, { status: 500 });
  }
}