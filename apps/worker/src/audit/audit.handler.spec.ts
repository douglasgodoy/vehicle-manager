import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AuditHandler } from './audit.handler';
import { AuditService } from './audit.service';
import { AuditAction } from '@app/shared';

jest.mock('@aws-sdk/client-sqs', () => ({
  SQSClient: jest.fn().mockImplementation(() => ({
    send: jest.fn().mockResolvedValue({ Messages: [] }),
  })),
  ReceiveMessageCommand: jest.fn(),
  DeleteMessageCommand: jest.fn(),
}));

describe('AuditHandler', () => {
  let handler: AuditHandler;
  let auditService: jest.Mocked<AuditService>;

  beforeEach(async () => {
    const mockAuditService = {
      saveAuditLog: jest.fn(),
    };

    const configValues: Record<string, string> = {
      SQS_QUEUE_URL: 'http://localhost:4566/000000000000/vehicle-events',
      SQS_ENDPOINT: 'http://localhost:4566',
      SQS_REGION: 'us-east-1',
      SQS_ACCESS_KEY_ID: 'test',
      SQS_SECRET_ACCESS_KEY: 'test',
    };

    const mockConfigService = {
      get: jest.fn((key: string) => configValues[key]),
      getOrThrow: jest.fn((key: string) => configValues[key]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditHandler,
        { provide: AuditService, useValue: mockAuditService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    handler = module.get<AuditHandler>(AuditHandler);
    auditService = module.get(AuditService);

    // Initialize the handler manually (skip poll loop)
    handler['queueUrl'] = 'http://localhost:4566/000000000000/vehicle-events';
    handler['sqsClient'] = { send: jest.fn().mockResolvedValue({}) } as any;
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('handleMessage', () => {
    it('should call saveAuditLog with correct args for a valid message', async () => {
      const event = {
        action: AuditAction.CREATE,
        vehicleId: 'vehicle-uuid',
        payload: { make: 'Toyota', model: 'Corolla' },
        timestamp: new Date().toISOString(),
      };

      const message = {
        Body: JSON.stringify(event),
        ReceiptHandle: 'receipt-handle-123',
      };

      auditService.saveAuditLog.mockResolvedValue({
        id: 'log-uuid',
        vehicleId: event.vehicleId,
        action: event.action,
        payload: event.payload,
        processedAt: new Date(),
      });

      await handler.handleMessage(message);

      expect(auditService.saveAuditLog).toHaveBeenCalledWith(
        AuditAction.CREATE,
        'vehicle-uuid',
        { make: 'Toyota', model: 'Corolla' },
      );
    });

    it('should not throw for invalid JSON in message body', async () => {
      const message = {
        Body: 'not-valid-json',
        ReceiptHandle: 'receipt-handle-456',
      };

      await expect(handler.handleMessage(message)).resolves.not.toThrow();
      expect(auditService.saveAuditLog).not.toHaveBeenCalled();
    });

    it('should not throw when Body is undefined', async () => {
      const message = {
        Body: undefined,
        ReceiptHandle: 'receipt-handle-789',
      };

      await expect(handler.handleMessage(message)).resolves.not.toThrow();
    });
  });
});
