/**
 * Switches for home-screen features that are built but not shown yet.
 * Set a value to true to bring the feature back; its code stays in place.
 */
export const FEATURES = {
  /** «حالة اليوم» card on the home screen (daily case that opens the simulation). */
  todayCase: false,
  /** «المحاكاة والألعاب» (the تعلّم tab). While false it shows «قريباً» and does not open. */
  simulation: false,
  /**
   * Flaticon credits section in «حول التطبيق». Hidden for now; the credits
   * are kept in src/config/iconCredits.ts and CREDITS.md. Set to true to show them again.
   */
  iconCredits: false
} as const;
