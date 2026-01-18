import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@/shared/lib/services/cookieConf";
import eventBus from "@/shared/utils/eventBus";
import axios, { type AxiosError, AxiosHeaders, type AxiosInstance } from "axios";

export class ApiSetupService {
  protected axiosInstance: AxiosInstance;

  constructor(baseURL?: string) {
    const url = baseURL || (import.meta.env.VITE_API_BASE_URL as string);

    this.axiosInstance = axios.create({
      baseURL: url,
    });

    this.setupInterceptors();
  }

  public deleteCredentials() {
    eventBus.emit("unauthorized");
    deleteCookie("__token");
    deleteCookie("__user");
    localStorage.removeItem("__token");
    localStorage.removeItem("__user");
  }

  public getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }

  private setupInterceptors() {
    this.axiosInstance.interceptors.request.use(
      (config) => {
        let token = getCookie("__token");
        const language = localStorage.getItem("language") || "uz";

        if (!token) {
          const localStorageToken = localStorage.getItem("__token");
          if (localStorageToken) {
            token = localStorageToken;
            setCookie("__token", localStorageToken, { maxAge: 24 * 60 * 60 });
          }
        }

        if (!config.headers) {
          config.headers = new AxiosHeaders();
        }
        config.headers["Accept-Language"] = language;
        if (token) {
          config.headers["Authorization"] = `Bearer ${token}`;
        } else {
          delete config.headers.Authorization;
        }

        return config;
      },
      (error) => Promise.reject(error),
    );

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const statusCode = error.response?.status;

        if ([401, 403].includes(statusCode!)) {
          const isLoginRequest = error.config?.url?.includes("/authorize");

          if (!isLoginRequest) {
            this.deleteCredentials();
          }

          return Promise.reject(error);
        }

        return Promise.reject(error);
      },
    );
  }
}
