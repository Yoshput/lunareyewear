import type { AnalyticsDateFilter } from "./types";

/**
 * Filter date range calculator (Asia/Jakarta UTC+7)
 */
export function getDateRangeFromFilter(
  filter: AnalyticsDateFilter,
  customStart?: string,
  customEnd?: string,
  now = new Date(),
  offsetMinutes = 420
): { startDate: string; endDate: string } {
  // Use WIB for both site events and the Cloudflare dashboard.
  const localNow = new Date(now.getTime() + offsetMinutes * 60000);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const todayStr = formatDate(localNow);

  switch (filter) {
    case "today":
      return { startDate: todayStr, endDate: todayStr };
    case "yesterday": {
      const y = new Date(localNow);
      y.setUTCDate(y.getUTCDate() - 1);
      const yStr = formatDate(y);
      return { startDate: yStr, endDate: yStr };
    }
    case "7d": {
      const past = new Date(localNow);
      past.setUTCDate(past.getUTCDate() - 6);
      return { startDate: formatDate(past), endDate: todayStr };
    }
    case "30d": {
      const past = new Date(localNow);
      past.setUTCDate(past.getUTCDate() - 29);
      return { startDate: formatDate(past), endDate: todayStr };
    }
    case "90d": {
      const past = new Date(localNow);
      past.setUTCDate(past.getUTCDate() - 89);
      return { startDate: formatDate(past), endDate: todayStr };
    }
    case "this_month": {
      const start = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), 1));
      return { startDate: formatDate(start), endDate: todayStr };
    }
    case "last_month": {
      const start = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth() - 1, 1));
      const end = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), 0));
      return { startDate: formatDate(start), endDate: formatDate(end) };
    }
    case "custom":
      return {
        startDate: customStart || todayStr,
        endDate: customEnd || todayStr,
      };
    default:
      return { startDate: todayStr, endDate: todayStr };
  }
}
