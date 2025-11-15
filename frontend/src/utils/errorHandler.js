import { toast } from "react-toastify";

// Error types for better categorization
export const ErrorTypes = {
  NETWORK: "NETWORK_ERROR",
  AUTHENTICATION: "AUTH_ERROR",
  VALIDATION: "VALIDATION_ERROR",
  PERMISSION: "PERMISSION_ERROR",
  SERVER: "SERVER_ERROR",
  UNKNOWN: "UNKNOWN_ERROR",
};

// Error severity levels
export const ErrorSeverity = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
};

class ErrorHandler {
  static logError(error, context = {}) {
    const errorLog = {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      context,
    };

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("🚨 Error logged:", errorLog);
    }

    // In production, you would send this to an error tracking service
    if (process.env.NODE_ENV === "production") {
      // Example: Send to error tracking service
      // this.sendToErrorService(errorLog);
    }

    return errorLog;
  }

  static handleApiError(error, showToast = true) {
    let errorMessage = "An unexpected error occurred";
    let errorType = ErrorTypes.UNKNOWN;
    let severity = ErrorSeverity.MEDIUM;

    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      switch (status) {
        case 400:
          errorMessage = data.message || "Invalid request data";
          errorType = ErrorTypes.VALIDATION;
          severity = ErrorSeverity.LOW;
          break;
        case 401:
          errorMessage = "Authentication failed. Please log in again.";
          errorType = ErrorTypes.AUTHENTICATION;
          severity = ErrorSeverity.HIGH;
          // Redirect to login if needed
          if (window.location.pathname !== "/login") {
            setTimeout(() => {
              window.location.href = "/login";
            }, 2000);
          }
          break;
        case 403:
          errorMessage = "You do not have permission to perform this action.";
          errorType = ErrorTypes.PERMISSION;
          severity = ErrorSeverity.MEDIUM;
          break;
        case 404:
          errorMessage = "The requested resource was not found.";
          errorType = ErrorTypes.SERVER;
          severity = ErrorSeverity.LOW;
          break;
        case 422:
          errorMessage = data.message || "Validation failed";
          errorType = ErrorTypes.VALIDATION;
          severity = ErrorSeverity.LOW;
          break;
        case 429:
          errorMessage = "Too many requests. Please try again later.";
          errorType = ErrorTypes.NETWORK;
          severity = ErrorSeverity.MEDIUM;
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          errorMessage = "Server error. Please try again later.";
          errorType = ErrorTypes.SERVER;
          severity = ErrorSeverity.HIGH;
          break;
        default:
          errorMessage = data.message || `Server error (${status})`;
          errorType = ErrorTypes.SERVER;
          severity = ErrorSeverity.MEDIUM;
      }
    } else if (error.request) {
      // Network error
      errorMessage = "Network error. Please check your internet connection.";
      errorType = ErrorTypes.NETWORK;
      severity = ErrorSeverity.HIGH;
    } else {
      // Other error
      errorMessage = error.message || "An unexpected error occurred";
      errorType = ErrorTypes.UNKNOWN;
      severity = ErrorSeverity.MEDIUM;
    }

    // Log the error
    this.logError(error, { type: errorType, severity });

    // Show toast notification
    if (showToast) {
      this.showErrorToast(errorMessage, severity);
    }

    return {
      message: errorMessage,
      type: errorType,
      severity,
      originalError: error,
    };
  }

  static showErrorToast(message, severity = ErrorSeverity.MEDIUM) {
    const toastOptions = {
      position: "top-right",
      autoClose: severity === ErrorSeverity.CRITICAL ? false : 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    };

    switch (severity) {
      case ErrorSeverity.LOW:
        toast.info(message, toastOptions);
        break;
      case ErrorSeverity.MEDIUM:
        toast.warning(message, toastOptions);
        break;
      case ErrorSeverity.HIGH:
      case ErrorSeverity.CRITICAL:
        toast.error(message, toastOptions);
        break;
      default:
        toast(message, toastOptions);
    }
  }

  static showSuccessToast(message) {
    toast.success(message, {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  }

  static showInfoToast(message) {
    toast.info(message, {
      position: "top-right",
      autoClose: 4000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  }

  // Handle form validation errors
  static handleValidationErrors(errors) {
    if (Array.isArray(errors)) {
      errors.forEach((error) => {
        this.showErrorToast(error.message || error, ErrorSeverity.LOW);
      });
    } else if (typeof errors === "object") {
      Object.values(errors).forEach((error) => {
        this.showErrorToast(error, ErrorSeverity.LOW);
      });
    } else {
      this.showErrorToast(errors, ErrorSeverity.LOW);
    }
  }

  // Handle async operation errors
  static async handleAsyncError(asyncFn, context = {}) {
    try {
      return await asyncFn();
    } catch (error) {
      this.handleApiError(error);
      throw error; // Re-throw so calling code can handle if needed
    }
  }

  // Retry mechanism for failed requests
  static async retryOperation(operation, maxRetries = 3, delay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        if (i === maxRetries - 1) {
          throw error; // Last attempt failed
        }

        // Wait before retrying
        await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }
}

// Export error handler utilities
export { ErrorHandler };

// Export convenience methods
export const handleApiError = ErrorHandler.handleApiError.bind(ErrorHandler);
export const showErrorToast = ErrorHandler.showErrorToast.bind(ErrorHandler);
export const showSuccessToast =
  ErrorHandler.showSuccessToast.bind(ErrorHandler);
export const showInfoToast = ErrorHandler.showInfoToast.bind(ErrorHandler);
export const handleValidationErrors =
  ErrorHandler.handleValidationErrors.bind(ErrorHandler);
export const handleAsyncError =
  ErrorHandler.handleAsyncError.bind(ErrorHandler);
export const retryOperation = ErrorHandler.retryOperation.bind(ErrorHandler);

export default ErrorHandler;
