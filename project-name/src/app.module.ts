import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { BankProxyMiddleware } from './bank-proxy/bank-proxy.middleware';
import { BankProxyModule } from './bank-proxy/bank-proxy.module';
import { DemoAccountsModule } from './demo-accounts/demo-accounts.module';
import { WalletModule } from './wallet/wallet.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DemoAccountsModule,
    WalletModule,
    BankProxyModule,
  ],
  controllers: [AppController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(BankProxyMiddleware).forRoutes('*');
  }
}
