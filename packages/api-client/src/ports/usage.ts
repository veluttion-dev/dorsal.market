import type { UsageSummary } from '@dorsal/schemas';

export interface UsagePort {
  getSummary(days: number): Promise<UsageSummary>;
}

/** Pasos de los embudos de compra y publicación; los mismos que acepta `POST /api/v1/events`. */
export type UsageEventName =
  | 'dorsal_viewed'
  | 'buy_clicked'
  | 'checkout_profile_missing'
  | 'checkout_started'
  | 'payment_confirmed'
  | 'profile_saved'
  | 'publish_started'
  | 'publish_step_photo'
  | 'publish_step_race'
  | 'publish_step_items'
  | 'publish_step_price'
  | 'published';
