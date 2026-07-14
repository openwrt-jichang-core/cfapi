import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET/PUT /api/redirect-rules - 管理重定向规则
export async function GET() {
  try {
    // 模拟获取重定向规则
    // 实际应用中需要调用Cloudflare Rulesets API
    
    const mockRules = [
      {
        id: 'rule-1',
        expression: '(http.host eq "old.com")',
        action: 'redirect',
        action_parameters: {
          from_value: {
            target_url: { value: 'https://new.com:8443' },
            status_code: 301,
            preserve_query_string: true
          }
        }
      }
    ];

    return NextResponse.json({ rules: mockRules });
  } catch (error) {
    console.error('Error fetching redirect rules:', error);
    return NextResponse.json({ error: 'Failed to fetch redirect rules' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { rules } = body;

    if (!rules || !Array.isArray(rules)) {
      return NextResponse.json({ error: 'Rules array is required' }, { status: 400 });
    }

    // 模拟更新重定向规则
    // 实际应用中需要调用Cloudflare Rulesets API
    
    return NextResponse.json({ 
      message: 'Redirect rules updated successfully',
      rules: rules
    });
  } catch (error) {
    console.error('Error updating redirect rules:', error);
    return NextResponse.json({ error: 'Failed to update redirect rules' }, { status: 500 });
  }
}