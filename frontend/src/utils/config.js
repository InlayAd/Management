const getApiBaseUrl = () => {
    // 1. If explicit env var is set (useful for production later on Render)
    if (import.meta.env.VITE_API_BASE_URL) {
        let url = import.meta.env.VITE_API_BASE_URL;
        if (url.endsWith('/')) url = url.slice(0, -1);
        if (!url.endsWith('/api')) url += '/api';
        return url;
    }

    // 2. Default to Local Backend for development
    return "http://localhost:5001/api";
};

export const API_BASE_URL = getApiBaseUrl();
