const API_URL = import.meta.env.VITE_API_URL || "";

export type LoginResponse = {
  token: string;
  usuario: {
    id: string;
    nombre: string;
    email: string;
    rol: string;
    cargo?: string | null;
  };
};

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("planovax_token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error en la solicitud");
  }

  return data.data as T;
}

export async function apiLogin(
  email: string,
  password: string
): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function apiGetDashboardResumen<T>() {
  return request<T>("/dashboard/resumen");
}