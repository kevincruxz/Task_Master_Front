"use client"

import { useState, useEffect } from "react"
import {
  apiService,
  type TaskResponse,
  type CreateTaskApiRequest,
  type UpdateTaskApiRequest,
  type ApiError,
} from "@/lib/api"
import type { Task } from "@/types/task"

// Convert API response to internal Task type
const mapApiTaskToTask = (apiTask: TaskResponse): Task => ({
  id: apiTask.id,
  title: apiTask.title,
  description: apiTask.description,
  completed: apiTask.completed,
  createdAt: apiTask.createdAt,
  updatedAt: apiTask.updatedAt,
  userId: apiTask.userId,
})

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch all tasks
  /*
  const fetchTasks = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const apiTasks = await apiService.getTasks()
      const mappedTasks = apiTasks.map(mapApiTaskToTask)
      setTasks(mappedTasks)
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Error al cargar las tareas")
      console.error("Failed to fetch tasks:", err)
    } finally {
      setIsLoading(false)
    }
  }
    */

  // Create new task
  const createTask = async (taskData: CreateTaskApiRequest): Promise<Task | null> => {
    try {
      setError(null)
      const newApiTask = await apiService.createTask(taskData)
      const newTask = mapApiTaskToTask(newApiTask)
      setTasks((prev) => [newTask, ...prev])
      return newTask
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Error al crear la tarea")
      console.error("Failed to create task:", err)
      return null
    }
  }

  // Update existing task
  const updateTask = async (taskId: string, updates: UpdateTaskApiRequest): Promise<Task | null> => {
    try {
      setError(null)
      const updatedApiTask = await apiService.updateTask(taskId, updates)
      const updatedTask = mapApiTaskToTask(updatedApiTask)
      setTasks((prev) => prev.map((task) => (task.id === taskId ? updatedTask : task)))
      return updatedTask
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Error al actualizar la tarea")
      console.error("Failed to update task:", err)
      return null
    }
  }

  // Delete task
  const deleteTask = async (taskId: string): Promise<boolean> => {
    try {
      setError(null)
      await apiService.deleteTask(taskId)
      setTasks((prev) => prev.filter((task) => task.id !== taskId))
      return true
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Error al eliminar la tarea")
      console.error("Failed to delete task:", err)
      return false
    }
  }

  // Toggle task completion
  const toggleTaskComplete = async (taskId: string): Promise<Task | null> => {
    const task = tasks.find((t) => t.id === taskId)
    if (!task) return null

    try {
      setError(null)
      const updatedApiTask = await apiService.toggleTaskComplete(taskId, !task.completed)
      const updatedTask = mapApiTaskToTask(updatedApiTask)
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)))
      return updatedTask
    } catch (err) {
      const apiError = err as ApiError
      setError(apiError.message || "Error al actualizar la tarea")
      console.error("Failed to toggle task completion:", err)
      return null
    }
  }

  // Load tasks on mount
  useEffect(() => {
    // fetchTasks()
  }, [])

  return {
    tasks,
    isLoading,
    error,
    // fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
  }
}
