import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { promises as fs } from 'fs';
import * as path from 'path';
import type { DemoAccount, DemoAccountProduct } from './demo-account.types';

const DEFAULT_BALANCE = 10_000;
const MAX_ACCOUNTS_PER_USER = 12;

@Injectable()
export class DemoAccountsStore implements OnModuleInit {
  private accounts: DemoAccount[] = [];
  private filePath!: string;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const dataDir =
      this.config.get<string>('DATA_DIR') ??
      path.join(process.cwd(), 'data');
    await fs.mkdir(dataDir, { recursive: true });
    this.filePath = path.join(dataDir, 'demo-accounts.json');
    await this.load();
  }

  private async load() {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      this.accounts = JSON.parse(raw) as DemoAccount[];
    } catch {
      this.accounts = [];
    }
  }

  private async persist() {
    await fs.writeFile(this.filePath, JSON.stringify(this.accounts, null, 2));
  }

  listForUser(userId: string): DemoAccount[] {
    return this.accounts
      .filter((a) => a.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }

  findById(userId: string, id: string): DemoAccount | undefined {
    return this.accounts.find((a) => a.userId === userId && a.id === id);
  }

  getActive(userId: string): DemoAccount | undefined {
    return this.accounts.find((a) => a.userId === userId && a.isActive);
  }

  async create(
    userId: string,
    projectName: string,
    product: DemoAccountProduct = 'futures_paper',
  ): Promise<DemoAccount> {
    const userAccounts = this.listForUser(userId);
    if (userAccounts.length >= MAX_ACCOUNTS_PER_USER) {
      throw new BadRequestException('حداکثر تعداد حساب دمو پر شده است');
    }

    const now = new Date().toISOString();
    const hasActive = userAccounts.some((a) => a.isActive);
    const account: DemoAccount = {
      id: crypto.randomUUID(),
      userId,
      projectName: projectName.trim(),
      product,
      balanceUsdt: DEFAULT_BALANCE,
      isActive: !hasActive,
      createdAt: now,
      updatedAt: now,
    };
    this.accounts.push(account);
    await this.persist();
    return account;
  }

  async select(userId: string, id: string): Promise<DemoAccount> {
    const target = this.findById(userId, id);
    if (!target) throw new NotFoundException('حساب دمو پیدا نشد');

    const now = new Date().toISOString();
    for (const a of this.accounts) {
      if (a.userId !== userId) continue;
      a.isActive = a.id === id;
      if (a.isActive) a.updatedAt = now;
    }
    await this.persist();
    return target;
  }

  async remove(userId: string, id: string): Promise<void> {
    const idx = this.accounts.findIndex(
      (a) => a.userId === userId && a.id === id,
    );
    if (idx < 0) throw new NotFoundException('حساب دمو پیدا نشد');

    const wasActive = this.accounts[idx].isActive;
    this.accounts.splice(idx, 1);

    if (wasActive) {
      const next = this.accounts.find((a) => a.userId === userId);
      if (next) next.isActive = true;
    }
    await this.persist();
  }

  async resetBalance(userId: string, id: string): Promise<DemoAccount> {
    const account = this.findById(userId, id);
    if (!account) throw new NotFoundException('حساب دمو پیدا نشد');
    account.balanceUsdt = DEFAULT_BALANCE;
    account.updatedAt = new Date().toISOString();
    await this.persist();
    return account;
  }
}
