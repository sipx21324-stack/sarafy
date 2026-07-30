import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DemoAccountsController } from './demo-accounts.controller';
import { DemoAccountsService } from './demo-accounts.service';
import { DemoAccountsStore } from './demo-accounts.store';

@Module({
  imports: [AuthModule],
  controllers: [DemoAccountsController],
  providers: [DemoAccountsService, DemoAccountsStore],
})
export class DemoAccountsModule {}
