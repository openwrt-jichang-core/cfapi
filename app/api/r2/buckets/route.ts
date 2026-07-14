import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET/POST /api/r2/buckets - 列表/创建存储桶
export async function GET() {
  try {
    // 模拟获取存储桶列表
    // 实际应用中需要调用Cloudflare R2 API
    
    const mockBuckets = [
      { name: 'test-bucket-1', created: new Date().toISOString() },
      { name: 'another-bucket', created: new Date().toISOString() }
    ];

    return NextResponse.json(mockBuckets);
  } catch (error) {
    console.error('Error fetching R2 buckets:', error);
    return NextResponse.json({ error: 'Failed to fetch R2 buckets' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json({ error: 'Bucket name is required' }, { status: 400 });
    }

    // 模拟创建存储桶
    // 实际应用中需要调用Cloudflare R2 API
    
    return NextResponse.json({ 
      message: `Bucket ${name} created successfully`,
      name: name,
      created: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error creating R2 bucket:', error);
    return NextResponse.json({ error: 'Failed to create R2 bucket' }, { status: 500 });
  }
}