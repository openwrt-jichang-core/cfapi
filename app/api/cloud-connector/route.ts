import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET/POST /api/cloud-connector - 管理Cloud Connector规则
export async function GET() {
  try {
    // 模拟获取Cloud Connector规则
    // 实际应用中需要调用Cloudflare Cloud Connector API
    
    const mockRules = [
      {
        id: 'cc-rule-1',
        cloud: 'AWS',
        domain: 'example.com',
        enabled: true
      },
      {
        id: 'cc-rule-2',
        cloud: 'Google Cloud',
        domain: 'test.example.com',
        enabled: false
      }
    ];

    return NextResponse.json(mockRules);
  } catch (error) {
    console.error('Error fetching Cloud Connector rules:', error);
    return NextResponse.json({ error: 'Failed to fetch Cloud Connector rules' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cloud, domain, enabled } = body;

    if (!cloud || !domain) {
      return NextResponse.json({ error: 'Cloud and domain are required' }, { status: 400 });
    }

    // 模拟创建Cloud Connector规则
    // 实际应用中需要调用Cloudflare Cloud Connector API
    
    const newRule = {
      id: `cc-rule-${Date.now()}`,
      cloud,
      domain,
      enabled: enabled || false
    };

    return NextResponse.json(newRule);
  } catch (error) {
    console.error('Error creating Cloud Connector rule:', error);
    return NextResponse.json({ error: 'Failed to create Cloud Connector rule' }, { status: 500 });
  }
}