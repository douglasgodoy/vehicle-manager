import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SQSClient,
  ReceiveMessageCommand,
  DeleteMessageCommand,
} from '@aws-sdk/client-sqs';
import { AuditService } from './audit.service';
import { IAuditEvent } from '@app/shared';

@Injectable()
export class AuditHandler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AuditHandler.name);
  private sqsClient: SQSClient;
  private queueUrl: string;
  private isRunning = false;

  constructor(
    private readonly auditService: AuditService,
    private readonly configService: ConfigService,
  ) {}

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
    this.isRunning = true;
    this.poll();
  }

  onModuleDestroy() {
    this.isRunning = false;
  }

  private async poll() {
    while (this.isRunning) {
      try {
        const response = await this.sqsClient.send(
          new ReceiveMessageCommand({
            QueueUrl: this.queueUrl,
            MaxNumberOfMessages: 10,
            WaitTimeSeconds: 20,
          }),
        );

        if (response.Messages) {
          for (const message of response.Messages) {
            await this.handleMessage(message);
          }
        }
      } catch (error) {
        this.logger.error(`Polling error: ${error.message}`);
        // Wait before retrying on error
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }
  }

  async handleMessage(message: {
    Body?: string;
    ReceiptHandle?: string;
  }): Promise<void> {
    try {
      const event: IAuditEvent = JSON.parse(message.Body);
      this.logger.log(
        `Processing ${event.action} event for vehicle ${event.vehicleId}`,
      );
      await this.auditService.saveAuditLog(
        event.action,
        event.vehicleId,
        event.payload,
      );

      if (message.ReceiptHandle) {
        await this.sqsClient.send(
          new DeleteMessageCommand({
            QueueUrl: this.queueUrl,
            ReceiptHandle: message.ReceiptHandle,
          }),
        );
      }
    } catch (error) {
      this.logger.error(`Failed to process message: ${error.message}`);
    }
  }
}
