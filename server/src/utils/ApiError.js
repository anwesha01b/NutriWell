export default class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }

  static badRequest(msg, details) {
    return new ApiError(400, msg, details);
  }
  static unauthorized(msg = 'Please log in to continue') {
    return new ApiError(401, msg);
  }
  static notFound(msg = 'Resource not found') {
    return new ApiError(404, msg);
  }
}
