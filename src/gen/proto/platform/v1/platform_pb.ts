/** Proto 枚举存根 — platform */

export enum Role {
  UNSPECIFIED = 0,
  VIEWER = 1,
  OPERATOR = 2,
  ADMIN = 3,
}

export enum AlertSeverity {
  UNSPECIFIED = 0,
  INFO = 1,
  WARNING = 2,
  CRITICAL = 3,
}

export enum AckStatus {
  UNSPECIFIED = 0,
  UNACKED = 1,
  ACKED = 2,
}

export enum ExportFormat {
  UNSPECIFIED = 0,
  PDF = 1,
  DOCX = 2,
  PNG = 3,
}
