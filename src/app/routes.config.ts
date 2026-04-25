export type AppRoute = {
  path: string;
  label: string;
  caption: string;
  track?: "Track A" | "Track B";
  primary?: boolean;
};

export const appRoutes: AppRoute[] = [
  { path: "/", label: "Home", caption: "Product overview" },
  {
    path: "/draft",
    label: "Draft",
    caption: "Manual picks and bans",
    track: "Track A",
    primary: true
  },
  {
    path: "/scouting",
    label: "Scouting",
    caption: "Player and team prep",
    track: "Track A"
  },
  {
    path: "/review",
    label: "Review",
    caption: "Post-game coaching",
    track: "Track B"
  },
  {
    path: "/trends",
    label: "Trends",
    caption: "Progress patterns",
    track: "Track B"
  }
];
