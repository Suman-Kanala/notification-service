import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type NotificationDocument = Notification & Document;

export enum NotificationType { EMAIL = 'email', IN_APP = 'in_app' }
export enum NotificationStatus { PENDING = 'pending', SENT = 'sent', FAILED = 'failed', READ = 'read' }

@Schema({ timestamps: true })
export class Notification {
  @Prop({ required: true, type: String }) userId: string;
  @Prop({ required: true, type: String }) title: string;
  @Prop({ required: true, type: String }) message: string;
  @Prop({ type: String, enum: NotificationType, default: NotificationType.IN_APP }) type: NotificationType;
  @Prop({ type: String, enum: NotificationStatus, default: NotificationStatus.PENDING }) status: NotificationStatus;
  @Prop({ type: Object }) metadata: Record<string, any>;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ userId: 1, status: 1 });
