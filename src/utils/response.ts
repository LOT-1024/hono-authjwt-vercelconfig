export interface ApiResponse<T = any> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  code?: string;
  details?: any;
}

export class ResponseHelper {
  static success<T>(data?: T, message?: string): ApiResponse<T> {
    return {
      status: 'success',
      data,
      message,
    };
  }

  static error(message: string, code?: string, details?: any): ApiResponse {
    return {
      status: 'error',
      message,
      code,
      details,
    };
  }
}