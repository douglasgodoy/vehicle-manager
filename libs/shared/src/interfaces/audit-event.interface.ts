import { AuditAction } from '../enums/audit-action.enum';

export interface IAuditEvent {
  action: AuditAction;
  vehicleId: string;
  payload: Record<string, any>;
  timestamp: string;
}
