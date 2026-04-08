import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { QueueService } from './queue.service';
import { AuditAction } from '@app/shared';

const mockSend = jest.fn();

jest.mock('@aws-sdk/client-sqs', () => {
  return {
    SQSClient: jest.fn().mockImplementation(() => ({
      send: mockSend,
    })),
    SendMessageCommand: jest.fn().mockImplementation((input) => input),
  };
});

const configValues: Record<string, string> = {
  SQS_QUEUE_URL: 'http://localhost:4566/000000000000/audit-queue',
  SQS_ENDPOINT: 'http://localhost:4566',
  SQS_REGION: 'us-east-1',
  SQS_ACCESS_KEY_ID: 'test',
  SQS_SECRET_ACCESS_KEY: 'test',
};

const mockConfigService = {
  get: jest.fn((key: string) => configValues[key]),
  getOrThrow: jest.fn((key: string) => configValues[key]),
};

describe('QueueService', () => {
  let service: QueueService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QueueService,
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<QueueService>(QueueService);
    service.onModuleInit();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('publishAuditEvent', () => {
    it('should send a message to SQS with the correct body', async () => {
      mockSend.mockResolvedValue({});

      const vehicleId = 'uuid-1';
      const payload = { placa: 'ABC1D23', modelo: 'Civic' };

      await service.publishAuditEvent(AuditAction.CREATE, vehicleId, payload);

      expect(mockSend).toHaveBeenCalledTimes(1);

      const { SendMessageCommand } = jest.requireMock('@aws-sdk/client-sqs');
      const callArg = SendMessageCommand.mock.calls[0][0];

      expect(callArg.QueueUrl).toBe('http://localhost:4566/000000000000/audit-queue');

      const body = JSON.parse(callArg.MessageBody);
      expect(body.action).toBe(AuditAction.CREATE);
      expect(body.vehicleId).toBe(vehicleId);
      expect(body.payload).toEqual(payload);
      expect(body.timestamp).toBeDefined();
    });

    it('should send UPDATE event with correct action', async () => {
      mockSend.mockResolvedValue({});

      await service.publishAuditEvent(AuditAction.UPDATE, 'uuid-2', { modelo: 'Accord' });

      const { SendMessageCommand } = jest.requireMock('@aws-sdk/client-sqs');
      const callArg = SendMessageCommand.mock.calls[0][0];
      const body = JSON.parse(callArg.MessageBody);

      expect(body.action).toBe(AuditAction.UPDATE);
      expect(body.vehicleId).toBe('uuid-2');
    });

    it('should send DELETE event with correct action', async () => {
      mockSend.mockResolvedValue({});

      await service.publishAuditEvent(AuditAction.DELETE, 'uuid-3', {});

      const { SendMessageCommand } = jest.requireMock('@aws-sdk/client-sqs');
      const callArg = SendMessageCommand.mock.calls[0][0];
      const body = JSON.parse(callArg.MessageBody);

      expect(body.action).toBe(AuditAction.DELETE);
    });

    it('should not throw when SQS send fails', async () => {
      mockSend.mockRejectedValue(new Error('SQS unavailable'));

      await expect(
        service.publishAuditEvent(AuditAction.CREATE, 'uuid-1', {}),
      ).resolves.not.toThrow();
    });
  });
});
