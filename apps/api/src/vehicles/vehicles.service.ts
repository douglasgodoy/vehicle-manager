import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from './entities/vehicle.entity';
import { CreateVehicleDto, UpdateVehicleDto, PaginationQueryDto, AuditAction } from '@app/shared';
import { QueueService } from '../queue/queue.service';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    private readonly queueService: QueueService,
  ) {}

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    const vehicle = this.vehicleRepository.create(dto);
    const saved = await this.vehicleRepository.save(vehicle);
    await this.queueService.publishAuditEvent(AuditAction.CREATE, saved.id, { ...saved });
    return saved;
  }

  async findAll(query: PaginationQueryDto): Promise<{
    data: Vehicle[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.vehicleRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({ where: { id } });
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with id "${id}" not found`);
    }
    return vehicle;
  }

  async update(id: string, dto: UpdateVehicleDto): Promise<Vehicle> {
    const vehicle = await this.findOne(id);
    const updated = this.vehicleRepository.merge(vehicle, dto);
    const saved = await this.vehicleRepository.save(updated);
    await this.queueService.publishAuditEvent(AuditAction.UPDATE, saved.id, { ...saved });
    return saved;
  }

  async remove(id: string): Promise<Vehicle> {
    const vehicle = await this.findOne(id);
    const removed = await this.vehicleRepository.remove(vehicle);
    await this.queueService.publishAuditEvent(AuditAction.DELETE, id, { ...removed });
    return removed;
  }
}
