export class CustomNotFoundError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 404;
    this.name = "NotFoundError";
  }
}

export class ConflictError extends Error {
  constructor(message, options) {
    super(message, options);
    this.statusCode = 409;
    this.name = "ConflictError";
  }
}
