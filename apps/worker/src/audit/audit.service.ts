import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleAuditLog } from './entities/vehicle-audit-log.entity';
import { AuditAction } from '@app/shared';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(VehicleAuditLog)
    private readonly auditLogRepository: Repository<VehicleAuditLog>,
  ) {}

  async saveAuditLog(
    action: AuditAction,
    vehicleId: string,
    payload: Record<string, any>,
  ): Promise<VehicleAuditLog> {
    const log = this.auditLogRepository.create({ vehicleId, action, payload });
    const saved = await this.auditLogRepository.save(log);
    this.logger.log(`Audit log saved: ${action} for vehicle ${vehicleId}`);
    return saved;
  }
}
