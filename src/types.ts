export type TreatmentMode = 'async' | 'video' | 'subscription';

export interface Treatment {
  id: string;
  name: string;
  /** Everyday words for the service, shown as the main title (the medical name sits under it). */
  plainName?: string;
  description: string;
  mode: TreatmentMode;
  subscriptionRequired: boolean;
  price?: string;
  durationMinutes?: string;
  category?: string;
  organSystem?: string;
  details?: string[];
  popular?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

