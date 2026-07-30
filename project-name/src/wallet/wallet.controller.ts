import { Controller, Get, Headers, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WalletService } from './wallet.service';

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly wallet: WalletService) {}

  /**
   * موجودی تومان و تتر کاربر — برای هدر و صفحه کیف پول اپ Flutter.
   */
  @Get('balances')
  balances(@Headers('authorization') authorization?: string) {
    return this.wallet.getBalances(authorization ?? '');
  }
}
