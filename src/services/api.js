import axios from 'axios';

/**
 * API Service - Axios Instance
 * Menangani komunikasi ke Backend Azure dengan JWT Otomatis.
 */
const api = axios.create({
    // Azure akan membaca VITE_API_URL dari Environment Variables yang kita set nanti
    baseURL: import.meta.env.VITE_API_URL || 'https://warung-pintar-api-dxhtbkfpeahsa9gh.southeastasia-01.azurewebsites.net/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor: Tempelkan token di setiap request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('wp_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interceptor: Tangani jika token expired (401)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('wp_token');
            localStorage.removeItem('wp_user');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

export default api;