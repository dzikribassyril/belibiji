// Utility to get API base URL
export const getApiBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
  }
  return 'http://localhost:5000';
};

// Example usage in components:
// const apiUrl = getApiBaseUrl();
// const response = await fetch(`${apiUrl}/api/v1/products`);
