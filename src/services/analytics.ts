export type EventName =
  | "game_view"
  | "game_target_placed"
  | "game_round_locked"
  | "game_round_result"
  | "game_replay"
  | "game_share_opened"
  | "game_share"
  | "game_newsletter_click"
  | "game_entry"
  | "page_view"
  | "section_view"
  | "daily_teaser_view"
  | "daily_teaser_click"
  | "daily_view"
  | "daily_amount_changed"
  | "daily_archive_opened"
  | "newsletter_view"
  | "newsletter_start"
  | "newsletter_submit"
  | "newsletter_error"
  | "newsletter_signup"
  | "daily_vote"
  | "daily_share"
  | "daily_merchant_click"
  | "calculator_used"
  | "category_selected"
  | "comparison_opened"
  | "benchmark_updated"
  | "share_opened"
  | "share_link_copied"
  | "share_card_downloaded"
  | "native_share_completed"
  | "goal_saved";
export type EventParameters = {
  item_id?: string;
  category?: string;
  method?: string;
  section?: string;
  edition_date?: string;
  placement?: string;
  outcome?: string;
};
export function safeParameters(parameters: EventParameters) {
  const safe: Record<string, string> = {};
  for (const key of [
    "item_id",
    "category",
    "method",
    "section",
    "edition_date",
    "placement",
    "outcome",
  ] as const) {
    const value = parameters[key];
    if (typeof value === "string" && /^[a-zA-Z0-9 _&-]{1,64}$/.test(value))
      safe[key] = value;
  }
  return safe;
}
export type BrowserSignals = {
  userAgent?: string;
  webdriver?: boolean;
  screenWidth?: number;
  screenHeight?: number;
};
// Scripted browsers produced every traffic "spike" to date. These are the
// signals they actually showed: automation flags, crawler user agents,
// 800x600 default screens, and "iPhones" wider than any real iPhone.
export function looksAutomated(signals: BrowserSignals) {
  const agent = signals.userAgent || "";
  if (signals.webdriver === true) return true;
  if (
    /headless|bot\b|crawl|spider|lighthouse|pagespeed|ptst|playwright|puppeteer|selenium|phantomjs|preview/i.test(
      agent,
    )
  )
    return true;
  const width = signals.screenWidth;
  const height = signals.screenHeight;
  if (!width || !height) return false;
  if (width === 800 && height === 600) return true;
  // iOS reports portrait points; the widest iPhone is 440.
  if (/iPhone|iPod/.test(agent) && Math.min(width, height) > 440) return true;
  return false;
}
function browserSignals(): BrowserSignals {
  const nav = typeof navigator === "undefined" ? undefined : navigator;
  const display = typeof screen === "undefined" ? undefined : screen;
  return {
    userAgent: nav?.userAgent,
    webdriver: nav?.webdriver,
    screenWidth: display?.width,
    screenHeight: display?.height,
  };
}
export function analyticsExcluded() {
  if (typeof window === "undefined") return true;
  if (looksAutomated(browserSignals())) return true;
  if (
    !["whatsbitcoinsprice.com", "www.whatsbitcoinsprice.com"].includes(
      location.hostname,
    )
  )
    return true;
  if (location.pathname.startsWith("/newsletter")) return true;
  try {
    return localStorage.getItem("bitcoin-analytics-excluded") === "true";
  } catch {
    return false;
  }
}
export function track(event: EventName, parameters: EventParameters = {}) {
  if (
    process.env.NODE_ENV !== "production" ||
    !process.env.NEXT_PUBLIC_MEASUREMENT_ID ||
    analyticsExcluded()
  )
    return;
  const analytics = window as typeof window & {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };
  analytics.dataLayer = analytics.dataLayer || [];
  const send =
    analytics.gtag ||
    function (...args: unknown[]) {
      analytics.dataLayer!.push(arguments);
    };
  send("event", event, {
    ...safeParameters(parameters),
    page_location: location.origin + location.pathname,
    page_path: location.pathname,
  });
}
