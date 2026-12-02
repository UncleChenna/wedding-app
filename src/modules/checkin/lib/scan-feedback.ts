export type ScanFeedback = {
  play?: () => void | Promise<void>;
  vibrate?: (duration: number) => boolean;
};

/** Call after showing the visual result; feedback is optional. */
export function requestScanFeedback(feedback: ScanFeedback): void {
  try {
    void Promise.resolve(feedback.play?.()).catch(() => {});
  } catch {
    // Some audio implementations throw synchronously.
  }
  try {
    feedback.vibrate?.(80);
  } catch {}
}
