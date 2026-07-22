// API base URL
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "guest" | "admin";
  createdAt: string;
}

export interface Attraction {
  id: string;
  name: string;
  province: string;
  description?: string;
  imageUrl?: string;
  createdAt: string;
  _count?: { accommodations: number };
}

export interface Accommodation {
  id: string;
  attractionId: string;
  attraction?: Attraction;
  name: string;
  address?: string;
  description?: string;
  imageUrl?: string;
  facilities?: Record<string, boolean>;
  rooms?: Room[];
  _count?: { rooms: number };
  createdAt: string;
}

export interface Room {
  id: string;
  accommodationId: string;
  accommodation?: { id: string; name: string };
  roomType: string;
  pricePerNight: number;
  capacity: number;
  description?: string;
  imageUrl?: string;
  status: "available" | "maintenance";
  createdAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  user?: Pick<User, "id" | "name" | "email">;
  roomId: string;
  room?: Room & { accommodation?: Accommodation };
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  paymentStatus: "pending" | "completed" | "cancelled";
  transactionRef?: string;
  notes?: string;
  createdAt: string;
}

export interface DashboardStats {
  overview: {
    totalBookings: number;
    totalCompleted: number;
    totalCancelled: number;
    totalRevenue: number;
    totalAccommodations: number;
    totalRooms: number;
    availableRooms: number;
  };
  monthly: { bookings: number; revenue: number };
  today: { bookings: number; revenue: number };
  recentBookings: Booking[];
  monthlyChart: { month: string; revenue: number; bookings: number }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

// ── Helper ────────────────────────────────────────────────────────────────────

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("tripstay_token");
}

async function fetchApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message ?? `HTTP ${res.status}`);
  }
  return json;
}

function cleanParams(params?: Record<string, any>): Record<string, string> {
  const result: Record<string, string> = {};
  if (!params) return result;
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      result[key] = String(value);
    }
  }
  return result;
}

// ── Auth API ──────────────────────────────────────────────────────────────────

export const authApi = {
  register: (body: { name: string; email: string; password: string; phone?: string }) =>
    fetchApi<{ user: User; token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    fetchApi<{ user: User; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

// ── Attractions API ───────────────────────────────────────────────────────────

export const attractionsApi = {
  list: (params?: { search?: string; province?: string }) => {
    const q = new URLSearchParams(cleanParams(params)).toString();
    return fetchApi<Attraction[]>(`/api/attractions${q ? `?${q}` : ""}`);
  },
  get: (id: string) => fetchApi<Attraction>(`/api/attractions/${id}`),
  create: (body: Partial<Attraction>) =>
    fetchApi<Attraction>("/api/attractions", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Attraction>) =>
    fetchApi<Attraction>(`/api/attractions/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id: string) => fetchApi(`/api/attractions/${id}`, { method: "DELETE" }),
};

// ── Accommodations API ────────────────────────────────────────────────────────

export const accommodationsApi = {
  list: (params?: { attractionId?: string; search?: string }) => {
    const q = new URLSearchParams(cleanParams(params)).toString();
    return fetchApi<Accommodation[]>(`/api/accommodations${q ? `?${q}` : ""}`);
  },
  get: (id: string) => fetchApi<Accommodation>(`/api/accommodations/${id}`),
  create: (body: Partial<Accommodation>) =>
    fetchApi<Accommodation>("/api/accommodations", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Accommodation>) =>
    fetchApi<Accommodation>(`/api/accommodations/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id: string) => fetchApi(`/api/accommodations/${id}`, { method: "DELETE" }),
};

// ── Rooms API ─────────────────────────────────────────────────────────────────

export const roomsApi = {
  list: (params?: { accommodationId?: string }) => {
    const q = new URLSearchParams(cleanParams(params)).toString();
    return fetchApi<Room[]>(`/api/rooms${q ? `?${q}` : ""}`);
  },
  getAvailable: (params: { accommodationId: string; checkIn: string; checkOut: string; capacity?: number }) => {
    const p: Record<string, string> = {
      accommodationId: params.accommodationId,
      checkIn: params.checkIn,
      checkOut: params.checkOut,
      ...(params.capacity != null && { capacity: String(params.capacity) }),
    };
    const q = new URLSearchParams(p).toString();
    return fetchApi<Room[]>(`/api/rooms/available?${q}`);
  },
  get: (id: string) => fetchApi<Room>(`/api/rooms/${id}`),
  create: (body: Partial<Room> & { pricePerNight: number }) =>
    fetchApi<Room>("/api/rooms", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Room>) =>
    fetchApi<Room>(`/api/rooms/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id: string) => fetchApi(`/api/rooms/${id}`, { method: "DELETE" }),
};

// ── Bookings API ──────────────────────────────────────────────────────────────

export const bookingsApi = {
  create: (body: { roomId: string; checkIn: string; checkOut: string; notes?: string }) =>
    fetchApi<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(body) }),
  myBookings: () => fetchApi<Booking[]>("/api/bookings/me"),
  list: (params?: { status?: string }) => {
    const q = new URLSearchParams(params as Record<string, string>).toString();
    return fetchApi<Booking[]>(`/api/bookings${q ? `?${q}` : ""}`);
  },
  get: (id: string) => fetchApi<Booking>(`/api/bookings/${id}`),
  cancel: (id: string) => fetchApi<Booking>(`/api/bookings/${id}/cancel`, { method: "PUT" }),
};

// ── Dashboard API ─────────────────────────────────────────────────────────────

export const dashboardApi = {
  stats: () => fetchApi<DashboardStats>("/api/dashboard/stats"),
};
