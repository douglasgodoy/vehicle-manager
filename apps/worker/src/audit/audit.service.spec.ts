import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from './audit.service';
import { VehicleAuditLog } from './entities/vehicle-audit-log.entity';
import { AuditAction } from '@app/shared';

describe('AuditService', () => {
  let service: AuditService;
  let repository: jest.Mocked<Repository<VehicleAuditLog>>;

  const mockLog: VehicleAuditLog = {
    id: 'test-uuid',
    vehicleId: 'vehicle-uuid',
    action: AuditAction.CREATE,
    payload: { make: 'Toyota' },
    processedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        {
          provide: getRepositoryToken(VehicleAuditLog),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
    repository = module.get(getRepositoryToken(VehicleAuditLog));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('saveAuditLog', () => {
    it('should create and save an audit log', async () => {
      repository.create.mockReturnValue(mockLog);
      repository.save.mockResolvedValue(mockLog);

      const result = await service.saveAuditLog(
        AuditAction.CREATE,
        'vehicle-uuid',
        { make: 'Toyota' },
      );

      expect(repository.create).toHaveBeenCalledWith({
        vehicleId: 'vehicle-uuid',
        action: AuditAction.CREATE,
        payload: { make: 'Toyota' },
      });
      expect(repository.save).toHaveBeenCalledWith(mockLog);
      expect(result).toEqual(mockLog);
    });

    it('should return the saved audit log', async () => {
      const savedLog = { ...mockLog, action: AuditAction.UPDATE };
      repository.create.mockReturnValue(savedLog);
      repository.save.mockResolvedValue(savedLog);

      const result = await service.saveAuditLog(
        AuditAction.UPDATE,
        'vehicle-uuid',
        { year: 2023 },
      );

      expect(result.action).toEqual(AuditAction.UPDATE);
    });
  });
});
