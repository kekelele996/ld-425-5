import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { ConstructionService } from '../services/construction.service';
import { AcceptanceStatus } from '../types/enums';
import { ok } from '../utils/response';

@Controller('construction')
export class ConstructionController {
  constructor(private readonly service: ConstructionService) {}

  @Get()
  async list() {
    return ok(await this.service.findAll());
  }

  @Get(':id/changes')
  async getChanges(@Param('id') id: string) {
    return ok(await this.service.getChangeHistory(id));
  }

  @Post(':id/inspect')
  async inspect(
    @Param('id') id: string,
    @Body() body: { acceptanceStatus: AcceptanceStatus; acceptanceNote: string; photos: string[] },
    @Req() req: Request
  ) {
    return ok(await this.service.inspect(id, body.acceptanceStatus, body.acceptanceNote, body.photos, req.user?.id ?? 'demo-contractor'));
  }

  @Post(':id/update-dates')
  async updateDates(
    @Param('id') id: string,
    @Body() body: { plannedStartDate: string; plannedEndDate: string; changeReason: string },
    @Req() req: Request
  ) {
    const user = req.user ?? { id: 'demo-manager', name: '演示项目经理', role: 'ProjectManager' as const };
    return ok(await this.service.updatePlannedDates(id, body.plannedStartDate, body.plannedEndDate, body.changeReason, user));
  }
}
