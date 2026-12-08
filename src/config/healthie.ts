import { createHealthieConfig } from './healthieConfig';

/** The app's Healthie settings for this build (see .env.example). */
export const healthie = createHealthieConfig(import.meta.env);
