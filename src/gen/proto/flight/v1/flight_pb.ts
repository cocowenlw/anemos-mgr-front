/** Proto 枚举存根 — flight */

export enum RiskType {
  UNSPECIFIED = 0,
  CROSSWIND = 1,
  TURBULENCE = 2,
  WINDSHEAR = 3,
  COMPOSITE = 4,
}

export enum RiskLevel {
  UNSPECIFIED = 0,
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  CRITICAL = 4,
}

export enum OptimizationObjective {
  UNSPECIFIED = 0,
  SAFEST = 1,
  SHORTEST = 2,
  BALANCED = 3,
}

export enum FlightReportType {
  UNSPECIFIED = 0,
  ROUTE_ASSESSMENT = 1,
  ROUTE_OPTIMIZATION = 2,
  REGIONAL_RISK = 3,
}
