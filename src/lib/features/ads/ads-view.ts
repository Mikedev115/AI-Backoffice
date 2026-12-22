/** Feedback banner state for the CSV upload area (owned by AdsPage). */
export interface UploadFeedback {
  tone: 'success' | 'error';
  message: string;
  details?: string[];
}
