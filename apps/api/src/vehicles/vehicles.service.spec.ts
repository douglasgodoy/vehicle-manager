import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { Vehicle } from './entities/vehicle.entity';
import { CreateVehicleDto, UpdateVehicleDto, PaginationQueryDto, AuditAction } from '@app/shared';
import { QueueService } from '../queue/queue.service';

const mockVehicle: Vehicle = {
  id: 'uuid-1',
  placa: 'ABC1D23',
  chassi: '12345678901234567',
  renavam: '12345678901',
  modelo: 'Civic',
  marca: 'Honda',
  ano: 2020,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findAndCount: jest.fn(),
  findOne: jest.fn(),
  merge: jest.fn(),
  remove: jest.fn(),
};

const mockQueueService = {
  publishAuditEvent: jest.fn().mockResolvedValue(undefined),
};

describe('VehiclesService', () => {
  let service: VehiclesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        {
          provide: getRepositoryToken(Vehicle),
          useValue: mockRepository,
        },
        {
          provide: QueueService,
          useValue: mockQueueService,
        },
      ],
    }).compile();

    service = module.get<VehiclesService>(VehiclesService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and save a vehicle', async () => {
      const dto: CreateVehicleDto = {
        placa: 'ABC1D23',
        chassi: '12345678901234567',
        renavam: '12345678901',
        modelo: 'Civic',
        marca: 'Honda',
        ano: 2020,
      };

      mockRepository.create.mockReturnValue(mockVehicle);
      mockRepository.save.mockResolvedValue(mockVehicle);

      const result = await service.create(dto);

      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockVehicle);
      expect(result).toEqual(mockVehicle);
    });

    it('should publish a CREATE audit event after saving', async () => {
      const dto: CreateVehicleDto = {
        placa: 'ABC1D23',
        chassi: '12345678901234567',
        renavam: '12345678901',
        modelo: 'Civic',
        marca: 'Honda',
        ano: 2020,
      };

      mockRepository.create.mockReturnValue(mockVehicle);
      mockRepository.save.mockResolvedValue(mockVehicle);

      await service.create(dto);

      expect(mockQueueService.publishAuditEvent).toHaveBeenCalledWith(
        AuditAction.CREATE,
        mockVehicle.id,
        { ...mockVehicle },
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const query: PaginationQueryDto = { page: 1, limit: 10 };
      mockRepository.findAndCount.mockResolvedValue([[mockVehicle], 1]);

      const result = await service.findAll(query);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual({
        data: [mockVehicle],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should calculate skip correctly for page 2', async () => {
      const query: PaginationQueryDto = { page: 2, limit: 5 };
      mockRepository.findAndCount.mockResolvedValue([[], 0]);

      await service.findAll(query);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        skip: 5,
        take: 5,
        order: { createdAt: 'DESC' },
      });
    });

    it('should use default pagination when not provided', async () => {
      const query: PaginationQueryDto = {};
      mockRepository.findAndCount.mockResolvedValue([[mockVehicle], 1]);

      const result = await service.findAll(query);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        order: { createdAt: 'DESC' },
      });
      expect(result.totalPages).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return a vehicle when found', async () => {
      mockRepository.findOne.mockResolvedValue(mockVehicle);

      const result = await service.findOne('uuid-1');

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'uuid-1' } });
      expect(result).toEqual(mockVehicle);
    });

    it('should throw NotFoundException when vehicle not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent-uuid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should find, merge and save the vehicle', async () => {
      const dto: UpdateVehicleDto = { modelo: 'Accord' };
      const updatedVehicle = { ...mockVehicle, modelo: 'Accord' };

      mockRepository.findOne.mockResolvedValue(mockVehicle);
      mockRepository.merge.mockReturnValue(updatedVehicle);
      mockRepository.save.mockResolvedValue(updatedVehicle);

      const result = await service.update('uuid-1', dto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'uuid-1' } });
      expect(mockRepository.merge).toHaveBeenCalledWith(mockVehicle, dto);
      expect(mockRepository.save).toHaveBeenCalledWith(updatedVehicle);
      expect(result).toEqual(updatedVehicle);
    });

    it('should publish an UPDATE audit event after saving', async () => {
      const dto: UpdateVehicleDto = { modelo: 'Accord' };
      const updatedVehicle = { ...mockVehicle, modelo: 'Accord' };

      mockRepository.findOne.mockResolvedValue(mockVehicle);
      mockRepository.merge.mockReturnValue(updatedVehicle);
      mockRepository.save.mockResolvedValue(updatedVehicle);

      await service.update('uuid-1', dto);

      expect(mockQueueService.publishAuditEvent).toHaveBeenCalledWith(
        AuditAction.UPDATE,
        updatedVehicle.id,
        { ...updatedVehicle },
      );
    });

    it('should throw NotFoundException if vehicle does not exist', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.update('nonexistent-uuid', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should find and remove the vehicle, returning the removed entity', async () => {
      mockRepository.findOne.mockResolvedValue(mockVehicle);
      mockRepository.remove.mockResolvedValue(mockVehicle);

      const result = await service.remove('uuid-1');

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'uuid-1' } });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockVehicle);
      expect(result).toEqual(mockVehicle);
    });

    it('should publish a DELETE audit event after removing', async () => {
      mockRepository.findOne.mockResolvedValue(mockVehicle);
      mockRepository.remove.mockResolvedValue(mockVehicle);

      await service.remove('uuid-1');

      expect(mockQueueService.publishAuditEvent).toHaveBeenCalledWith(
        AuditAction.DELETE,
        'uuid-1',
        { ...mockVehicle },
      );
    });

    it('should throw NotFoundException if vehicle does not exist', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('nonexistent-uuid')).rejects.toThrow(NotFoundException);
    });
  });
});
