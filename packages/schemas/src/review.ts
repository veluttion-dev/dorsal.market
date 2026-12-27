import { z } from 'zod';
import { IsoDateTime, Pagination, REVIEW_COMMENT_MAX, Uuid } from './common';

export const Review = z.object({
  id: Uuid,
  transaction_id: Uuid,
  reviewer_id: Uuid,
  reviewee_id: Uuid,
  /** Rol de quien valora: `buyer` valora a un vendedor y `seller` a un comprador. */
  reviewer_role: z.enum(['buyer', 'seller']).optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  // Solo llega al usuario valorado.
  reviewer_name: z.string().nullable().optional(),
  created_at: IsoDateTime,
});
export type Review = z.infer<typeof Review>;

export const ReviewPage = Pagination.extend({ items: z.array(Review) });
export type ReviewPage = z.infer<typeof ReviewPage>;

export const CreateReviewInput = z.object({
  transaction_id: Uuid,
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(REVIEW_COMMENT_MAX).optional(),
});
export type CreateReviewInput = z.infer<typeof CreateReviewInput>;
