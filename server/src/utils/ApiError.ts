export class ApiError extends Error {
  public readonly statusCode: number

  public readonly isOperational: boolean

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational

    Object.setPrototypeOf(this, new.target.prototype)

    Error.captureStackTrace(this, this.constructor)
  }

  static badRequest(message = 'Bad request.'): ApiError {
    return new ApiError(message, 400)
  }

  static unauthorized(message = 'Unauthorized.'): ApiError {
    return new ApiError(message, 401)
  }

  static forbidden(message = 'Forbidden.'): ApiError {
    return new ApiError(message, 403)
  }

  static notFound(message = 'Resource not found.'): ApiError {
    return new ApiError(message, 404)
  }

  static conflict(message = 'Conflict.'): ApiError {
    return new ApiError(message, 409)
  }

  static internal(message = 'An unexpected error occurred.'): ApiError {
    return new ApiError(message, 500, false)
  }
}
