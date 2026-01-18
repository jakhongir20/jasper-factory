interface ValidationErrorDetail {
  type: string;
  loc: (string | number)[];
  msg: string;
  input: unknown;
}

interface CustomError extends Error {
  response?: {
    data?: {
      detail?: string[] | ValidationErrorDetail[];
    };
    status?: number;
  };
}

export function formatValidationErrorsForDisplay(error: unknown): string[] {
  if (!(error instanceof Error)) {
    return ["An unknown error occurred"];
  }

  const customError = error as CustomError;
  const details = customError?.response?.data?.detail;

  if (!details || !Array.isArray(details)) {
    return [customError.message || "An error occurred"];
  }

  return details.map((detail) => {
    if (typeof detail === "string") {
      return detail;
    }

    // Handle ValidationErrorDetail objects
    const field = detail.loc.slice(1).join(".");
    return field ? `${field}: ${detail.msg}` : detail.msg;
  });
}
