export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  createdAt: string
  updatedAt: string
  userId: string
}

export interface CreateTaskRequest {
  title: string
  description: string
  userId: string
}

export interface UpdateTaskRequest {
  id: string
  title?: string
  description?: string
  completed?: boolean
}
