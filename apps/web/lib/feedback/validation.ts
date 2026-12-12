import { z } from 'zod';

export const FEEDBACK_MAX_ATTACHMENTS = 3;
export const FEEDBACK_MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;
export const FEEDBACK_ATTACHMENT_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
] as const;

// base64 ocupa ~4/3 del original
const MAX_BASE64_LENGTH = Math.ceil((FEEDBACK_MAX_ATTACHMENT_BYTES * 4) / 3) + 4;

export const FeedbackAttachmentSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  contentType: z.enum(FEEDBACK_ATTACHMENT_TYPES),
  content: z
    .string()
    .min(1)
    .max(MAX_BASE64_LENGTH)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/),
});

export const FeedbackInputSchema = z.object({
  message: z.string().trim().min(20).max(4000),
  contactEmail: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().email().optional(),
  ),
  pageUrl: z.string().url().optional(),
  userAgent: z.string().max(1000).optional(),
  userId: z.string().optional(),
  userEmail: z.string().email().optional(),
  userName: z.string().max(200).optional(),
  attachments: z.array(FeedbackAttachmentSchema).max(FEEDBACK_MAX_ATTACHMENTS).optional(),
  submittedAt: z.string().datetime(),
});
