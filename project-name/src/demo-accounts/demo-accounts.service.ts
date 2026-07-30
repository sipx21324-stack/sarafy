import { Injectable } from '@nestjs/common';
import { CreateDemoAccountDto } from './dto/create-demo-account.dto';
import { DemoAccountsStore } from './demo-accounts.store';
import type { DemoAccount } from './demo-account.types';

@Injectable()
export class DemoAccountsService {
  constructor(private readonly store: DemoAccountsStore) {}

  list(userId: string): DemoAccount[] {
    return this.store.listForUser(userId);
  }

  getActive(userId: string): DemoAccount | null {
    return this.store.getActive(userId) ?? null;
  }

  create(userId: string, dto: CreateDemoAccountDto): Promise<DemoAccount> {
    return this.store.create(userId, dto.projectName, dto.product);
  }

  select(userId: string, id: string): Promise<DemoAccount> {
    return this.store.select(userId, id);
  }

  remove(userId: string, id: string): Promise<void> {
    return this.store.remove(userId, id);
  }

  reset(userId: string, id: string): Promise<DemoAccount> {
    return this.store.resetBalance(userId, id);
  }
}
