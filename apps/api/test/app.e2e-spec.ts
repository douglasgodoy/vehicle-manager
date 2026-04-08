import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { default as request } from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { VehiclesModule } from '../src/vehicles/vehicles.module';
import { Vehicle } from '../src/vehicles/entities/vehicle.entity';
import { QueueModule } from '../src/queue/queue.module';
import { QueueService } from '../src/queue/queue.service';

// Mock QueueService to avoid SQS dependency in e2e tests
const mockQueueService = {
  onModuleInit: jest.fn(),
  publishAuditEvent: jest.fn().mockResolvedValue(undefined),
};

describe('Vehicles API (e2e)', () => {
  let app: INestApplication;
  let createdVehicleId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Vehicle],
          synchronize: true,
        }),
        ThrottlerModule.forRoot({ throttlers: [{ ttl: 60000, limit: 100 }] }),
        QueueModule,
        VehiclesModule,
      ],
    })
      .overrideProvider(QueueService)
      .useValue(mockQueueService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const vehicleDto = {
    placa: 'TST1A23',
    chassi: '1HGBH41JXMN109186',
    renavam: '12345678901',
    modelo: 'Civic',
    marca: 'Honda',
    ano: 2023,
  };

  it('POST /api/v1/vehicles - should create a vehicle', () => {
    return request(app.getHttpServer())
      .post('/api/v1/vehicles')
      .send(vehicleDto)
      .expect(201)
      .then((res) => {
        expect(res.body.id).toBeDefined();
        expect(res.body.placa).toBe('TST1A23');
        createdVehicleId = res.body.id;
      });
  });

  it('GET /api/v1/vehicles - should list vehicles', () => {
    return request(app.getHttpServer())
      .get('/api/v1/vehicles')
      .expect(200)
      .then((res) => {
        expect(res.body.data).toBeDefined();
        expect(res.body.total).toBeGreaterThanOrEqual(1);
      });
  });

  it('GET /api/v1/vehicles/:id - should get vehicle by id', () => {
    return request(app.getHttpServer())
      .get(`/api/v1/vehicles/${createdVehicleId}`)
      .expect(200)
      .then((res) => {
        expect(res.body.id).toBe(createdVehicleId);
      });
  });

  it('PATCH /api/v1/vehicles/:id - should update vehicle', () => {
    return request(app.getHttpServer())
      .patch(`/api/v1/vehicles/${createdVehicleId}`)
      .send({ modelo: 'Civic Touring' })
      .expect(200)
      .then((res) => {
        expect(res.body.modelo).toBe('Civic Touring');
      });
  });

  it('DELETE /api/v1/vehicles/:id - should delete vehicle', () => {
    return request(app.getHttpServer())
      .delete(`/api/v1/vehicles/${createdVehicleId}`)
      .expect(200);
  });

  it('GET /api/v1/vehicles/:id - should return 404 for deleted vehicle', () => {
    return request(app.getHttpServer())
      .get(`/api/v1/vehicles/${createdVehicleId}`)
      .expect(404);
  });

  it('POST /api/v1/vehicles - should reject invalid placa', () => {
    return request(app.getHttpServer())
      .post('/api/v1/vehicles')
      .send({ ...vehicleDto, placa: 'INVALID' })
      .expect(400);
  });

  it('POST /api/v1/vehicles - should reject missing fields', () => {
    return request(app.getHttpServer())
      .post('/api/v1/vehicles')
      .send({ placa: 'ABC1D23' })
      .expect(400);
  });
});
