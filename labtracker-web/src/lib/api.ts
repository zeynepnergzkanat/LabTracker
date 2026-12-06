import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Personel girişi yapıldıysa her isteğe Bearer jetonu eklenir.
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Oturum süresi dolduysa (401) panelde giriş sayfasına yönlendir.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      localStorage.getItem("token")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("email");
      localStorage.removeItem("displayName");
      window.location.href = "/yonetim/giris";
    }
    return Promise.reject(error);
  }
);

export default api;
