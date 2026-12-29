export type NavRouteId =
  | "landing"
  | "workspace"
  | "new-analysis"
  | "saved-briefs"
  | "how-it-works";

export interface NavItem {
  readonly id: Exclude<NavRouteId, "landing">;
  readonly label: string;
  readonly description: string;
  readonly statusLabel?: string;
}
