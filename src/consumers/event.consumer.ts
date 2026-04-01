import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker } from 'bullmq';
import { RedisService } from '../redis/redis.service.js';
import { NotificationsService } from '../modules/notifications/notifications.service.js';

@Injectable()
export class EventConsumer {
  private readonly logger = new Logger(EventConsumer.name);
  private workers: Worker[] = [];

  constructor(
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(RedisService) private redisService: RedisService,
    @Inject(NotificationsService) private notificationsService: NotificationsService,
  ) {}

  startWorkers(): void {
    const redisUrl = this.configService.get('redis.url');
    if (!redisUrl) {
      this.logger.warn('REDIS_URL not configured — event consumers disabled');
      return;
    }

    const prefix = this.configService.get('redis.bullmqPrefix') || 'saanvi';

    // payment-events queue: payment.verified and payment.rejected
    const paymentWorker = new Worker('payment-events', async (job) => {
      if (job.name === 'payment.verified') {
        const { userId, courseTitle, userEmail, userName, amount } = job.data;
        this.logger.log(`Sending payment verified email to ${userEmail}`);
        await this.notificationsService.sendEmail(
          userId,
          userEmail,
          `Enrollment Confirmed — ${courseTitle} | Saanvi Careers`,
          `<p>Hi ${userName || 'there'},</p><p>Your payment of ₹${amount} for <strong>${courseTitle}</strong> has been verified. You are now enrolled!</p><p>Start learning at <a href="https://saanvicareers.com">saanvicareers.com</a></p>`,
          { type: 'payment.verified', courseTitle },
        );
      } else if (job.name === 'payment.rejected') {
        const { userId, courseTitle, userEmail, userName, reason } = job.data;
        this.logger.log(`Sending payment rejection email to ${userEmail}`);
        await this.notificationsService.sendEmail(
          userId,
          userEmail,
          `Payment Not Verified — ${courseTitle} | Saanvi Careers`,
          `<p>Hi ${userName || 'there'},</p><p>Unfortunately your payment for <strong>${courseTitle}</strong> could not be verified.</p><p>Reason: ${reason || 'Please contact support'}</p>`,
          { type: 'payment.rejected', courseTitle },
        );
      }
    }, { connection: this.redisService.createConnection({ maxRetriesPerRequest: null }), prefix, concurrency: 2 });

    // notifications queue: user.synced (welcome email on first sync — published by auth-service)
    const authWorker = new Worker('notifications', async (job) => {
      if (job.name === 'user.synced') {
        const { userId, email, name, isNew } = job.data;
        if (isNew) {
          this.logger.log(`Sending welcome email to ${email}`);
          await this.notificationsService.sendEmail(
            userId,
            email,
            'Welcome to Saanvi Careers!',
            `<p>Hi ${name || 'there'},</p><p>Welcome to Saanvi Careers! We're excited to have you on board.</p><p>Browse our courses at <a href="https://saanvicareers.com">saanvicareers.com</a></p>`,
            { type: 'user.synced' },
          );
        }
      } else if (job.name === 'payment.proof.uploaded') {
        const { userEmail, courseTitle, paymentId } = job.data;
        this.logger.log(`Payment proof uploaded for ${courseTitle} — paymentId=${paymentId}`);
        // In-app notification for admin; email not sent (admin checks dashboard)
        await this.notificationsService.create(
          'admin',
          'Payment Proof Received',
          `A payment proof was uploaded for "${courseTitle}" (paymentId: ${paymentId}). Please verify in the admin dashboard.`,
          undefined,
          { type: 'payment.proof.uploaded', paymentId },
        );
      }
    }, { connection: this.redisService.createConnection({ maxRetriesPerRequest: null }), prefix, concurrency: 2 });

    paymentWorker.on('failed', (job, err) => this.logger.error(`Payment event job ${job?.id} failed: ${err.message}`));
    authWorker.on('failed', (job, err) => this.logger.error(`Notification event job ${job?.id} failed: ${err.message}`));

    this.workers.push(paymentWorker, authWorker);
    this.logger.log('Event consumers started (payment-events, notifications)');
  }

  async onApplicationShutdown() {
    for (const w of this.workers) await w.close();
  }
}
