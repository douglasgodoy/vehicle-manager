import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { AuditAction, IAuditEvent } from '@app/shared';

@Injectable()
export class QueueService implements OnModuleInit {
  private readonly logger = new Logger(QueueService.name);
  private sqsClient: SQSClient;
  private queueUrl: string;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.queueUrl = this.configService.getOrThrow<string>('SQS_QUEUE_URL');
    this.sqsClient = new SQSClient({
      endpoint: this.configService.getOrThrow<string>('SQS_ENDPOINT'),
      region: this.configService.getOrThrow<string>('SQS_REGION'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('SQS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow<string>('SQS_SECRET_ACCESS_KEY'),
      },
    });
  }

  async publishAuditEvent(
    action: AuditAction,
    vehicleId: string,
    payload: Record<string, any>,
  ): Promise<void> {
    const event: IAuditEvent = {
      action,
      vehicleId,
      payload,
      timestamp: new Date().toISOString(),
    };

    const command = new SendMessageCommand({
      QueueUrl: this.queueUrl,
      MessageBody: JSON.stringify(event),
    });

    try {
      await this.sqsClient.send(command);
      this.logger.log(`Published ${action} event for vehicle ${vehicleId}`);
    } catch (error) {
      this.logger.error(`Failed to publish event: ${error.message}`);
    }
  }
}
