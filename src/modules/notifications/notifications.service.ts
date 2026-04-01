import { Injectable, Logger, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationDocument, NotificationType, NotificationStatus } from './schemas/notification.schema.js';
import { EmailService } from '../../email/email.service.js';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
    @Inject(EmailService) private emailService: EmailService,
  ) {}

  async create(userId: string, title: string, message: string, type = NotificationType.IN_APP, metadata?: Record<string, any>) {
    return this.notificationModel.create({ userId, title, message, type, metadata });
  }

  async sendEmail(userId: string, to: string, title: string, message: string, metadata?: Record<string, any>) {
    const notification = await this.create(userId, title, message, NotificationType.EMAIL, metadata);
    try {
      await this.emailService.send({ to, subject: title, html: `<p>${message}</p>` });
      await this.notificationModel.findByIdAndUpdate(notification._id, { status: NotificationStatus.SENT });
    } catch (err) {
      await this.notificationModel.findByIdAndUpdate(notification._id, { status: NotificationStatus.FAILED });
      this.logger.error('Failed to send notification email', err);
    }
    return notification;
  }

  async getForUser(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.notificationModel.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.notificationModel.countDocuments({ userId }),
    ]);
    return { items, total, page, limit };
  }

  async markRead(notificationId: string, userId: string) {
    return this.notificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { status: NotificationStatus.READ },
      { new: true },
    );
  }

  async markAllRead(userId: string) {
    await this.notificationModel.updateMany(
      { userId, status: { $ne: NotificationStatus.READ } },
      { status: NotificationStatus.READ },
    );
    return { success: true };
  }
}
