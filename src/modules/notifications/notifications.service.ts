import { Injectable, Logger, NotImplementedException } from '@nestjs/common';
import { Notification, NotificationType, NotificationStatus } from './schemas/notification.schema.js';
import { EmailService } from '../../email/email.service.js';

// TODO: Inject AWS DB repository (DynamoDB / RDS) when AWS DB is configured
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private emailService: EmailService) {}

  async create(userId: string, title: string, message: string, type = NotificationType.IN_APP, metadata?: Record<string, any>): Promise<Notification> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async sendEmail(userId: string, to: string, title: string, message: string, metadata?: Record<string, any>) {
    // Email sending works without DB — just skip persistence until DB is wired
    try {
      await this.emailService.send({ to, subject: title, html: `<p>${message}</p>` });
      this.logger.log(`Email sent to ${to}: ${title}`);
    } catch (err) {
      this.logger.error('Failed to send notification email', err);
    }
  }

  async getForUser(userId: string, page = 1, limit = 20) {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async markRead(notificationId: string, userId: string) {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async markAllRead(userId: string) {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }
}
