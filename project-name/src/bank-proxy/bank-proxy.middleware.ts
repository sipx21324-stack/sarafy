import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { BankProxyService } from './bank-proxy.service';

@Injectable()
export class BankProxyMiddleware implements NestMiddleware {
  constructor(private readonly proxy: BankProxyService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const path = req.originalUrl?.split('?')[0] ?? req.path;
    if (this.proxy.shouldSkip(path)) {
      next();
      return;
    }
    if (!path.startsWith('/api/v1/')) {
      next();
      return;
    }
    void this.proxy.forward(req, res);
  }
}
