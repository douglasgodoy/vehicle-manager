import { Test, TestingModule } from '@nestjs/testing';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto, UpdateVehicleDto, PaginationQueryDto } from '@app/shared';
import { Vehicle } from './entities/vehicle.entity';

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

const mockPaginatedResult = {
  data: [mockVehicle],
  total: 1,
  page: 1,
  limit: 10,
  totalPages: 1,
};

const mockVehiclesService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('VehiclesController', () => {
  let controller: VehiclesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VehiclesController],
      providers: [
        {
          provide: VehiclesService,
          useValue: mockVehiclesService,
        },
      ],
    }).compile();

    controller = module.get<VehiclesController>(VehiclesController);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with the DTO and return the created vehicle', async () => {
      const dto: CreateVehicleDto = {
        placa: 'ABC1D23',
        chassi: '12345678901234567',
        renavam: '12345678901',
        modelo: 'Civic',
        marca: 'Honda',
        ano: 2020,
      };

      mockVehiclesService.create.mockResolvedValue(mockVehicle);

      const result = await controller.create(dto);

      expect(mockVehiclesService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockVehicle);
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with the pagination query', async () => {
      const query: PaginationQueryDto = { page: 1, limit: 10 };
      mockVehiclesService.findAll.mockResolvedValue(mockPaginatedResult);

      const result = await controller.findAll(query);

      expect(mockVehiclesService.findAll).toHaveBeenCalledWith(query);
      expect(result).toEqual(mockPaginatedResult);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with the id', async () => {
      mockVehiclesService.findOne.mockResolvedValue(mockVehicle);

      const result = await controller.findOne('uuid-1');

      expect(mockVehiclesService.findOne).toHaveBeenCalledWith('uuid-1');
      expect(result).toEqual(mockVehicle);
    });
  });

  describe('update', () => {
    it('should call service.update with the id and DTO', async () => {
      const dto: UpdateVehicleDto = { modelo: 'Accord' };
      const updatedVehicle = { ...mockVehicle, modelo: 'Accord' };
      mockVehiclesService.update.mockResolvedValue(updatedVehicle);

      const result = await controller.update('uuid-1', dto);

      expect(mockVehiclesService.update).toHaveBeenCalledWith('uuid-1', dto);
      expect(result).toEqual(updatedVehicle);
    });
  });

  describe('remove', () => {
    it('should call service.remove with the id and return the removed vehicle', async () => {
      mockVehiclesService.remove.mockResolvedValue(mockVehicle);

      const result = await controller.remove('uuid-1');

      expect(mockVehiclesService.remove).toHaveBeenCalledWith('uuid-1');
      expect(result).toEqual(mockVehicle);
    });
  });
});
