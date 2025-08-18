// API Configuration and Service Layer for .NET Backend Integration

const API_BASE_URL = "https://taskmanager20250818102257-dcetgjcne7h2gvfq.canadacentral-01.azurewebsites.net/"

// API Response Types
interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
}

interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
}

// Auth Types
interface LoginRequest {
  email: string
  password: string
}

interface LoginResponse {
  token: string
  user: {
    id: string
    email: string
    name: string
  }
  expiresAt: string
}

interface RegisterRequest {
  email: string
  password: string
  nombre: string
}

// Task API Types
interface TaskResponse {
  id: string
  title: string
  description: string
  completed: boolean
  createdAt: string
  updatedAt: string
  userId: string
}

interface CreateTaskApiRequest {
  title: string
  description: string
  userId: string
}

interface UpdateTaskApiRequest {
  title?: string
  description?: string
  completed?: boolean
  userId?: string
}

class ApiService {
  private getAuthToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem("authToken")
  }

  private getHeaders(includeAuth = true): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (includeAuth) {
      const token = this.getAuthToken()
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }
    }

    return headers
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const error: ApiError = {
        message: errorData.message || `HTTP Error: ${response.status}`,
        status: response.status,
        errors: errorData.errors,
      }
      throw error
    }

    return response.json()
  }

  // Authentication Methods
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: this.getHeaders(false),
      body: JSON.stringify(credentials),
    })

    return this.handleResponse<LoginResponse>(response)
  }

  async register(userData: RegisterRequest): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: this.getHeaders(false),
      body: JSON.stringify(userData),
    })

    console.log("Register response:", response)

    return this.handleResponse<LoginResponse>(response)
  }

  async validateToken(): Promise<{ valid: boolean; user?: LoginResponse["user"] }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/validate`, {
        method: "GET",
        headers: this.getHeaders(),
      })

      if (response.ok) {
        const data = await response.json()
        return { valid: true, user: data.user }
      }
      return { valid: false }
    } catch {
      return { valid: false }
    }
  }

  async refreshToken(): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: this.getHeaders(),
    })

    return this.handleResponse<LoginResponse>(response)
  }

  // Task Management Methods

  async getTasks(): Promise<TaskResponse[]> {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: "GET",
      headers: this.getHeaders(),
    })

    return this.handleResponse<TaskResponse[]>(response)
  }

  async getTask(id: string): Promise<TaskResponse> {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: "GET",
      headers: this.getHeaders(),
    })

    return this.handleResponse<TaskResponse>(response)
  }

  async createTask(task: CreateTaskApiRequest): Promise<TaskResponse> {
    const response = await fetch(`${API_BASE_URL}/tasks/create-task`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(task),
    })

    return this.handleResponse<TaskResponse>(response)
  }

  async updateTask(id: string, updates: UpdateTaskApiRequest): Promise<TaskResponse> {
    const response = await fetch(`${API_BASE_URL}/complete-task/${id}`, {
      method: "PUT",
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    })

    return this.handleResponse<TaskResponse>(response)
  }

  async deleteTask(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/delete-task/${id}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Failed to delete task: ${response.status}`)
    }
  }

  async toggleTaskComplete(id: string, completed: boolean): Promise<TaskResponse> {
    return this.updateTask(id, { completed })
  }
}

// Export singleton instance
export const apiService = new ApiService()

// Export types for use in components
export type {
  ApiError,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  TaskResponse,
  CreateTaskApiRequest,
  UpdateTaskApiRequest,
}
