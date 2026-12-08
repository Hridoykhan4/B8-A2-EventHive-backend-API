export interface ValidationErrorItem {
  field: string;
  message: string;
}

class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: ValidationErrorItem[];

  constructor(
    statusCode: number,
    message: string,
    errors?: ValidationErrorItem[],
  ) {
    super(message);
    this.statusCode = statusCode;
    if(errors) {
        this.errors = errors;
    }
  }
}

export default AppError;
