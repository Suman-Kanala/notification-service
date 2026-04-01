import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend: Resend | null = null;
  private from: string;

  constructor(@Inject(ConfigService) private configService: ConfigService) {}

  private initialize() {
    if (this.resend) return;
    const apiKey = this.configService.get('email.apiKey');
    this.from = this.configService.get('email.from') || 'Saanvi Careers <noreply@saanvicareers.com>';
    if (apiKey) {
      this.resend = new Resend(apiKey);
    } else {
      this.logger.warn('RESEND_API_KEY not configured, email service disabled');
    }
  }

  async send(opts: { to: string; subject: string; html: string }): Promise<{ success: boolean; error?: string }> {
    this.initialize();
    if (!this.resend) {
      this.logger.warn(`Email skipped (not configured): to=${opts.to} subject="${opts.subject}"`);
      return { success: false, error: 'Email service not configured' };
    }
    try {
      const response = await this.resend.emails.send({ from: this.from, to: opts.to, subject: opts.subject, html: opts.html });
      if (response.error) {
        this.logger.error('Email send failed:', response.error);
        return { success: false, error: response.error.message };
      }
      this.logger.log(`Email sent: to=${opts.to} subject="${opts.subject}"`);
      return { success: true };
    } catch (error) {
      this.logger.error('Email send error:', error.message);
      return { success: false, error: error.message };
    }
  }
}
