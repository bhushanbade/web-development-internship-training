export interface ErrorDetail {
  field: string;
  message: string;
}

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string = 'HTTP_ERROR',
    public readonly details?: ErrorDetail[]
  ) {
    super(message);
    this.name = 'HttpError';
  }
}
