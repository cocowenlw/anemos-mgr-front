/** Proto 枚举存根 — 管理端不依赖 @bufbuild/protobuf，仅提供枚举数值定义 */

export enum RegionStatus {
  UNSPECIFIED = 0,
  ACTIVE = 1,
  INACTIVE = 2,
  PREPARING = 3,
}

export enum ErrorCode {
  OK = 0,
  INVALID_PARAMETER = 10001,
  RESOURCE_NOT_FOUND = 10002,
  RESOURCE_ALREADY_EXISTS = 10003,
  PERMISSION_DENIED = 10004,
  UNAUTHENTICATED = 10005,
  RATE_LIMITED = 10006,
  INTERNAL_ERROR = 10007,
  SERVICE_UNAVAILABLE = 10008,
  OPERATION_TIMEOUT = 10009,
}

export enum JobStatus {
  UNSPECIFIED = 0,
  QUEUED = 1,
  RUNNING = 2,
  SUCCEEDED = 3,
  FAILED = 4,
  CANCELLED = 5,
}

export enum SortOrder {
  UNSPECIFIED = 0,
  ASC = 1,
  DESC = 2,
}
