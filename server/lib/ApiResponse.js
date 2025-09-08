class ApiResponse {
  constructor(statusCode = 200, message = "", data = null) {
    this.statusCode = statusCode;
    this.message = message;
    if (!data) {
      this.success = false;
    } else {
      this.data = data;
      this.success = true;
    }
  }
}

export default ApiResponse;
