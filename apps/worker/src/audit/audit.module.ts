import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleAuditLog } from './entities/vehicle-audit-log.entity';
import { AuditService } from './audit.service';
import { AuditHandler } from './audit.handler';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleAuditLog])],
  providers: [AuditService, AuditHandler],
})
export class AuditModule {}
