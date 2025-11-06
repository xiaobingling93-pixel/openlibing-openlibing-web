export interface BasicResponse {
  code: number;
  result: any;
  message: string;
}

export enum ErrorCode {
  SUCCESS = 200,
  FAILED = 500,
  UNATHURIZED = 401,
}
