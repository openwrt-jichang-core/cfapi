import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/kv - 获取所有KV键
export async function GET() {
  try {
    // 模拟获取KV键列表
    // 实际应用中需要连接到Cloudflare KV存储
    
    const mockKeys = [
      { key: 'test-key-1', size: 1024 },
      { key: 'test-key-2', size: 2048 },
      { key: 'another-key', size: 512 }
    ];

    return NextResponse.json(mockKeys);
  } catch (error) {
    console.error('Error fetching KV keys:', error);
    return NextResponse.json({ error: 'Failed to fetch KV keys' }, { status: 500 });
  }
}

// GET /api/kv/[key] - 获取指定KV值
export async function GET_KEY(request: NextRequest, { params }: { params: { key: string } }) {
  try {
    if (!params.key) {
      return NextResponse.json({ error: 'Key is required' }, { status: 400 });
    }

    // 模拟获取KV值
    // 实际应用中需要从Cloudflare KV存储获取值
    
    const mockValue = `Value for key: ${params.key}`;

    return NextResponse.json({ value: mockValue });
  } catch (error) {
    console.error('Error fetching KV value:', error);
    return NextResponse.json({ error: 'Failed to fetch KV value' }, { status: 500 });
  }
}

// PUT /api/kv/[key] - 设置KV值
export async function PUT_KEY(request: NextRequest, { params }: { params: { key: string } }) {
  try {
    if (!params.key) {
      return NextResponse.json({ error: 'Key is required' }, { status: 400 });
    }

    const body = await request.json();
    const { value } = body;

    if (value === undefined) {
      return NextResponse.json({ error: 'Value is required' }, { status: 400 });
    }

    // 模拟设置KV值
    // 实际应用中需要将值存储到Cloudflare KV存储
    
    return NextResponse.json({ message: `Key ${params.key} set successfully` });
  } catch (error) {
    console.error('Error setting KV value:', error);
    return NextResponse.json({ error: 'Failed to set KV value' }, { status: 500 });
  }
}

// DELETE /api/kv/[key] - 删除KV值
export async function DELETE_KEY(request: NextRequest, { params }: { params: { key: string } }) {
  try {
    if (!params.key) {
      return NextResponse.json({ error: 'Key is required' }, { status: 400 });
    }

    // 模拟删除KV值
    // 实际应用中需要从Cloudflare KV存储删除值
    
    return NextResponse.json({ message: `Key ${params.key} deleted successfully` });
  } catch (error) {
    console.error('Error deleting KV value:', error);
    return NextResponse.json({ error: 'Failed to delete KV value' }, { status: 500 });
  }
}