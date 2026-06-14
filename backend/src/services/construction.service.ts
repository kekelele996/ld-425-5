import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConstructionNode } from '../models/constructionNode.entity';
import { ConstructionNodeChange } from '../models/constructionNodeChange.entity';
import { AcceptanceStatus } from '../types/enums';
import { AuditLogService } from './auditLog.service';
import { RequestUser } from '../types/interfaces';

@Injectable()
export class ConstructionService {
  constructor(
    @InjectRepository(ConstructionNode) private readonly repo: Repository<ConstructionNode>,
    @InjectRepository(ConstructionNodeChange) private readonly changeRepo: Repository<ConstructionNodeChange>,
    private readonly auditLog: AuditLogService
  ) {}

  findAll() {
    return this.repo.find({ relations: ['project'], order: { plannedStartDate: 'ASC' } });
  }

  async inspect(id: string, acceptanceStatus: AcceptanceStatus, acceptanceNote: string, photos: string[], userId: string) {
    const node = await this.repo.findOneByOrFail({ id });
    node.acceptanceStatus = acceptanceStatus;
    node.acceptanceNote = acceptanceNote;
    node.acceptancePhotoUrls = photos;
    await this.auditLog.record({ userId, action: 'inspect_construction', entity: 'ConstructionNode', entityId: id });
    return this.repo.save(node);
  }

  async updatePlannedDates(
    id: string,
    plannedStartDate: string,
    plannedEndDate: string,
    changeReason: string,
    user: RequestUser
  ) {
    const node = await this.repo.findOneByOrFail({ id });
    const oldPlannedStartDate = node.plannedStartDate;
    const oldPlannedEndDate = node.plannedEndDate;

    if (oldPlannedStartDate === plannedStartDate && oldPlannedEndDate === plannedEndDate) {
      return node;
    }

    const changeRecord = this.changeRepo.create({
      nodeId: id,
      oldPlannedStartDate,
      oldPlannedEndDate,
      newPlannedStartDate: plannedStartDate,
      newPlannedEndDate: plannedEndDate,
      changeReason,
      operatorId: user.id,
      operatorName: user.name
    });
    await this.changeRepo.save(changeRecord);

    node.plannedStartDate = plannedStartDate;
    node.plannedEndDate = plannedEndDate;
    await this.auditLog.record({ userId: user.id, action: 'update_construction_dates', entity: 'ConstructionNode', entityId: id });
    return this.repo.save(node);
  }

  getChangeHistory(nodeId: string) {
    return this.changeRepo.find({ where: { nodeId }, order: { createdAt: 'DESC' } });
  }
}
