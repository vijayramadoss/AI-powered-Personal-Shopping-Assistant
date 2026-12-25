// An error we expect and are happy to show to the customer.
// Anything else is treated as a bug and hidden behind a generic message.
export class AppError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}
