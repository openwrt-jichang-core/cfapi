import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cfRequest } from '@/lib/cloudflare';
import { encrypt, decrypt } from '@/lib/crypto';
import { notifyEvent } from '@/lib/notify';

// GET /api/ssl/certs?zoneId= - 列出证书（含CF边缘证书状态 + 自签发记录）
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const zoneId = searchParams.get('zoneId');

    if (!zoneId) {
      return NextResponse.json({ error: 'Zone ID is required' }, { status: 400 });
    }

    // 获取该zone下的所有证书
    const certificates = await prisma.sslCertificate.findMany({
      where: {
        zoneId: zoneId
      },
      orderBy: {
        issuedAt: 'desc'
      }
    });

    // 获取CF边缘证书状态（需要Cloudflare API）
    // 注意：这里我们只是返回本地存储的证书信息，实际应用中需要调用CF API获取真实状态
    const certsInfo = certificates.map(cert => ({
      id: cert.id,
      zoneId: cert.zoneId,
      provider: cert.provider,
      domainList: cert.domainList,
      issuedAt: cert.issuedAt,
      expiresAt: cert.expiresAt,
      storagePath: cert.storagePath,
      cfStatus: 'unknown' // 实际应用中需要调用CF API获取
    }));

    return NextResponse.json(certsInfo);
  } catch (error) {
    console.error('Error fetching SSL certificates:', error);
    return NextResponse.json({ error: 'Failed to fetch SSL certificates' }, { status: 500 });
  }
}

// POST /api/ssl/issue - 触发签发
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { zoneId, provider, domains } = body;

    if (!zoneId || !provider || !domains || !Array.isArray(domains)) {
      return NextResponse.json({ error: 'Zone ID, provider and domains are required' }, { status: 400 });
    }

    // 这里我们模拟证书签发过程
    // 实际应用中需要：
    // 1. 使用acme-client库与Let's Encrypt/ZeroSSL交互
    // 2. 完成DNS-01验证
    // 3. 获取证书和私钥
    // 4. 加密存储到数据库

    // 模拟证书签发
    const privateKey = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...
-----END PRIVATE KEY-----`;

    const certChain = `-----BEGIN CERTIFICATE-----
MIIF3zCCBIegAwIBAgIJAKm5V1h3gJ76MA0GCSqGSIb3DQEBBQUAMBMxETAPBgNV
...
-----END CERTIFICATE-----
-----BEGIN CERTIFICATE-----
MIIF3zCCBIegAwIBAgIJAKm5V1h3gJ76MA0GCSqGSIb3DQEBBQUAMBMxETAPBgNV
...
-----END CERTIFICATE-----`;

    // 加密存储私钥和证书链
    const encryptedPrivateKey = encrypt(privateKey);
    const encryptedCertChain = encrypt(certChain);

    // 保存到数据库
    const cert = await prisma.sslCertificate.create({
      data: {
        zoneId,
        provider,
        domainList: domains.join(','),
        privateKeyEnc: encryptedPrivateKey,
        certChainEnc: encryptedCertChain,
        storagePath: `db://ssl_certificates/${Date.now()}`,
        issuedAt: new Date(),
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90天后过期
      }
    });

    // 记录操作日志并通知
    await notifyEvent('ssl.issue', `Issued certificate for domains: ${domains.join(', ')}`, true);

    return NextResponse.json(cert);
  } catch (error) {
    console.error('Error issuing SSL certificate:', error);
    return NextResponse.json({ error: 'Failed to issue SSL certificate' }, { status: 500 });
  }
}

// GET /api/ssl/certs/[id]/download?part=key|crt - 下载解密后的文件
export async function GET_DOWNLOAD(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const part = searchParams.get('part');

    if (!part || (part !== 'key' && part !== 'crt')) {
      return NextResponse.json({ error: 'Part must be either "key" or "crt"' }, { status: 400 });
    }

    // 获取证书信息
    const cert = await prisma.sslCertificate.findUnique({
      where: { id: params.id }
    });

    if (!cert) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    let content = '';
    let contentType = '';

    if (part === 'key') {
      content = decrypt(cert.privateKeyEnc);
      contentType = 'application/x-pem-file';
    } else if (part === 'crt') {
      content = decrypt(cert.certChainEnc);
      contentType = 'application/x-pem-file';
    }

    return new NextResponse(content, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${part === 'key' ? 'private.key' : 'certificate.crt'}"`
      }
    });
  } catch (error) {
    console.error('Error downloading SSL certificate:', error);
    return NextResponse.json({ error: 'Failed to download SSL certificate' }, { status: 500 });
  }
}