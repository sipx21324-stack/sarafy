import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';

@Injectable()
export class BankProxyService {
  private readonly logger = new Logger(BankProxyService.name);

  constructor(private readonly config: ConfigService) {}

  private bankBase(): string {
    return (
      this.config.get<string>('BANK_API_URL') ??
      'http://127.0.0.1:5000/api/v1'
    ).replace(/\/$/, '');
  }

  shouldSkip(path: string): boolean {
    const normalized = path.startsWith('/api/v1')
      ? path
      : `/api/v1${path.startsWith('/') ? path : `/${path}`}`;
    return (
      normalized.startsWith('/api/v1/demo-accounts') ||
      normalized.startsWith('/api/v1/wallet') ||
      normalized === '/api/v1/health' ||
      normalized === '/api/v1' ||
      normalized === '/api/v1/'
    );
  }

  async forward(req: Request, res: Response): Promise<void> {
    const bankBase = this.bankBase();
    const original = req.originalUrl || req.url;
    const suffix = original.replace(/^\/api\/v1/, '') || '/';
    const target = `${bankBase}${suffix}`;

    const headers = new Headers();
    const auth = req.headers.authorization;
    const contentType = req.headers['content-type'];
    if (auth) headers.set('Authorization', auth);
    if (contentType) headers.set('Content-Type', contentType);

    let body: BodyInit | undefined;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      if (req.body !== undefined && req.body !== null) {
        if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
          body = req.body as BodyInit;
        } else if (contentType?.includes('application/json')) {
          body = JSON.stringify(req.body);
        }
      }
    }

    try {
      const upstream = await fetch(target, {
        method: req.method,
        headers,
        body,
      });
      const text = await upstream.text();
      res.status(upstream.status);
      const upstreamType = upstream.headers.get('content-type');
      if (upstreamType) res.setHeader('Content-Type', upstreamType);
      res.send(text);
    } catch (err) {
      this.logger.error(`Bank proxy failed ${req.method} ${target}`, err);
      res.status(502).json({
        message:
          'هسته بانکی در دسترس نیست. bank-api را روی پورت 5000 اجرا کنید.',
      });
    }
  }
}
