export type IconName =
  | "chart"
  | "list"
  | "coffee"
  | "cart"
  | "car"
  | "heart"
  | "tag"
  | "clock"
  | "coin"
  | "search"
  | "arrow-up"
  | "arrow-down"
  | "chevron-left"
  | "chevron-right"
  | "target"
  | "calendar"
  | "plus";

const PATHS: Record<IconName, string[]> = {
  chart: ["M5 20V11", "M12 20V4", "M19 20v-6"],
  list: ["M9 6h11", "M9 12h11", "M9 18h11", "M4.5 6h.01", "M4.5 12h.01", "M4.5 18h.01"],
  coffee: [
    "M5 9h11v4a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V9z",
    "M16 11h1.5a2 2 0 0 1 0 4H16",
    "M8 4v2",
    "M12 4v2",
  ],
  cart: [
    "M3 5h2l2.2 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L19.5 9H6",
    "M9.5 20h.01",
    "M16.5 20h.01",
  ],
  car: [
    "M5 16v-4.5L7 6h10l2 5.5V16",
    "M3 16h18",
    "M7 16v2.5",
    "M17 16v2.5",
    "M7.5 12.5h.01",
    "M16.5 12.5h.01",
  ],
  heart: ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"],
  tag: ["M3 12V4h8l10 10-8 8L3 12z", "M7.5 7.5h.01"],
  clock: ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0", "M12 7v5l3 2"],
  coin: [
    "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0",
    "M12 7v10",
    "M14.5 9.5h-3.2a1.5 1.5 0 0 0 0 3h1.4a1.5 1.5 0 0 1 0 3H9.5",
  ],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "M21 21l-4.3-4.3"],
  "arrow-up": ["M12 19V5", "M5 12l7-7 7 7"],
  "arrow-down": ["M12 5v14", "M19 12l-7 7-7-7"],
  "chevron-left": ["M15 6l-6 6 6 6"],
  "chevron-right": ["M9 6l6 6-6 6"],
  target: [
    "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0",
    "M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
    "M12 12h.01",
  ],
  calendar: [
    "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z",
    "M4 10h16",
    "M8 3v4",
    "M16 3v4",
  ],
  plus: ["M12 5v14", "M5 12h14"],
};

/** Ícones de traço fino (24x24), herdam a cor do texto. */
export function Icon({
  name,
  className = "size-5",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
