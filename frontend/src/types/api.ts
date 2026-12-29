export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
}

export type HealthState =
  | { status: "checking" }
  | { status: "connected"; data: HealthResponse }
  | { status: "disconnected"; message: string };
