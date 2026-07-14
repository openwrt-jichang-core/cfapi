import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/d1/query - 执行D1查询
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sql, params } = body;

    if (!sql) {
      return NextResponse.json({ error: 'SQL query is required' }, { status: 400 });
    }

    // 验证SQL语句（简单安全检查）
    const upperSql = sql.trim().toUpperCase();
    if (upperSql.startsWith('DELETE') || upperSql.startsWith('UPDATE') || upperSql.startsWith('INSERT')) {
      return NextResponse.json({ error: 'Only SELECT queries are allowed' }, { status: 400 });
    }

    // 模拟D1查询执行
    // 实际应用中，这里需要连接到Cloudflare D1数据库并执行查询
    
    // 这里返回模拟结果
    const mockResult = [
      {
        id: 1,
        name: 'Test Record',
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        name: 'Another Record',
        created_at: new Date().toISOString()
      }
    ];

    return NextResponse.json({
      results: mockResult,
      columns: ['id', 'name', 'created_at']
    });
  } catch (error) {
    console.error('Error executing D1 query:', error);
    return NextResponse.json({ error: 'Failed to execute D1 query' }, { status: 500 });
  }
}