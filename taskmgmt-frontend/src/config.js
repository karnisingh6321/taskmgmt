// API Configuration
// In production (Docker), use relative path or environment variable
// In development, use localhost

const getApiUrl = () => {
  // Check if we're in production (served by nginx)
  if (import.meta.env.PROD) {
    // In Docker, backend is accessible at the same host on port 8080
    return window.location.protocol + '//' + window.location.hostname + ':8080';
  }
  // Development mode
  return 'http://localhost:8080';
};

export const API_URL = getApiUrl();
