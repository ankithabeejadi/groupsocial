/** YYYY-MM-DD for "today" in the given IANA timezone (matches updates.episode_date). */
export const todayIn = (timeZone: string): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());

export const prettyDate = (isoDate: string): string =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

export const localTimezone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
