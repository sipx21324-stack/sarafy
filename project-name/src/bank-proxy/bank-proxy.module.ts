import { Module } from '@nestjs/common';
import { BankProxyMiddleware } from './bank-proxy.middleware';
import { BankProxyService } from './bank-proxy.service';

@Module({
  providers: [BankProxyService, BankProxyMiddleware],
  exports: [BankProxyService, BankProxyMiddleware],
})
export class BankProxyModule {}
