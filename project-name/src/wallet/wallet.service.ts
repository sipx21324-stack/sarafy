import {
  BadGatewayException,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { WalletBalancesResponse } from './wallet.types';

type BankWalletOverview = {
  fiat?: {
    balanceToman?: string;
    balanceRial?: string;
  };
  balances?: Array<{
    asset: string;
    available: string;
    status?: 'active' | 'coming_soon';
  }>;
};

@Injectable()
export class WalletService {
  constructor(private readonly config: ConfigService) {}

  private bankBase(): string {
    return (
      this.config.get<string>('BANK_API_URL') ??
      'http://127.0.0.1:5000/api/v1'
    ).replace(/\/$/, '');
  }

  async getBalances(accessToken: string): Promise<WalletBalancesResponse> {
    if (!accessToken?.trim()) {
      throw new UnauthorizedException('توکن احراز هویت ارسال نشده است.');
    }

    const target = `${this.bankBase()}/exchange/wallet`;
    let upstream: Response;
    try {
      upstream = await fetch(target, {
        headers: {
          Authorization: accessToken.startsWith('Bearer ')
            ? accessToken
            : `Bearer ${accessToken}`,
        },
      });
    } catch {
      throw new BadGatewayException(
        'هسته بانکی در دسترس نیست. bank-api را روی پورت 5000 اجرا کنید.',
      );
    }

    const raw = await upstream.text();
    let data: Record<string, unknown> = {};
    try {
      data = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    } catch {
      throw new BadGatewayException('پاسخ نامعتبر از هسته بانکی.');
    }

    if (!upstream.ok) {
      const message =
        typeof data.message === 'string'
          ? data.message
          : Array.isArray(data.message)
            ? data.message.join(' — ')
            : 'خطا در دریافت موجودی کیف پول.';
      throw new HttpException(
        { statusCode: upstream.status, message },
        upstream.status,
      );
    }

    const overview = data as BankWalletOverview;
    const usdtRow = overview.balances?.find((row) => row.asset === 'USDT');

    return {
      toman: {
        currency: 'IRT',
        balance: overview.fiat?.balanceToman ?? '0',
        balanceRial: overview.fiat?.balanceRial ?? '0',
        label: 'تومان',
      },
      usdt: {
        asset: 'USDT',
        network: 'TRON',
        balance: usdtRow?.available ?? '0',
        label: 'تتر',
        status: usdtRow?.status ?? 'active',
      },
      updatedAt: new Date().toISOString(),
    };
  }
}
