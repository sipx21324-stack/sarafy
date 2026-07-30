import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { JwtPayload } from '../auth/jwt.strategy';
import { DemoAccountsService } from './demo-accounts.service';
import { CreateDemoAccountDto } from './dto/create-demo-account.dto';

type AuthedRequest = Request & { user: JwtPayload };

@Controller('demo-accounts')
@UseGuards(JwtAuthGuard)
export class DemoAccountsController {
  constructor(private readonly demoAccounts: DemoAccountsService) {}

  @Get()
  list(@Req() req: AuthedRequest) {
    return this.demoAccounts.list(req.user.sub);
  }

  @Get('active')
  active(@Req() req: AuthedRequest) {
    return this.demoAccounts.getActive(req.user.sub);
  }

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateDemoAccountDto) {
    return this.demoAccounts.create(req.user.sub, dto);
  }

  @Patch(':id/select')
  select(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.demoAccounts.select(req.user.sub, id);
  }

  @Patch(':id/reset')
  reset(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.demoAccounts.reset(req.user.sub, id);
  }

  @Delete(':id')
  remove(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.demoAccounts.remove(req.user.sub, id);
  }
}
