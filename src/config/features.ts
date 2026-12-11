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
   * Flaticon credits in «حول التطبيق». The free Flaticon licence asks for
   * credit, so keep this on unless the icons are covered by a Premium plan.
   */
  iconCredits: true
} as const;
