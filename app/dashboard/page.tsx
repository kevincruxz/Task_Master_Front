"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { useTasks } from "@/hooks/use-tasks"
import { DashboardHeader } from "@/components/dashboard-header"
import { TaskGrid } from "@/components/task-grid"
import { TaskFormDialog } from "@/components/task-form-dialog"
import { DeleteTaskDialog } from "@/components/delete-task-dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Task, CreateTaskRequest, UpdateTaskRequest } from "@/types/task"

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const {
    tasks,
    isLoading: tasksLoading,
    error: tasksError,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
  } = useTasks()

  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/")
      return
    }
  }, [user, authLoading, router])

  const handleToggleComplete = async (taskId: string) => {
    await toggleTaskComplete(taskId)
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setIsTaskDialogOpen(true)
  }

  const handleDelete = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId)
    if (task) {
      setDeletingTask(task)
      setIsDeleteDialogOpen(true)
    }
  }

  const handleCreateTask = () => {
    setEditingTask(null)
    setIsTaskDialogOpen(true)
  }

  const handleTaskSubmit = async (data: CreateTaskRequest | UpdateTaskRequest) => {
    if ("id" in data) {
      await updateTask(data.id, {
        title: data.title,
        description: data.description,
        userId: user?.id,
      })
    } else {
      if (user) {
        await createTask({
          title: data.title,
          description: data.description,
          userId: user.id,
        });
      } else {
        console.log("User is not logged in");
      }
    }
  }

  const handleConfirmDelete = async (taskId: string) => {
    await deleteTask(taskId)
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader onCreateTask={handleCreateTask} />

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Mis Tareas</h2>
          <p className="text-muted-foreground">
            Tienes {tasks.filter((t) => !t.completed).length} tareas pendientes de {tasks.length} totales
          </p>
        </div>

        {tasksError && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{tasksError}</AlertDescription>
          </Alert>
        )}

        {tasksLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <TaskGrid tasks={tasks} onToggleComplete={handleToggleComplete} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </main>

      <TaskFormDialog
        open={isTaskDialogOpen}
        onOpenChange={setIsTaskDialogOpen}
        task={editingTask}
        onSubmit={handleTaskSubmit}
      />

      <DeleteTaskDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        task={deletingTask}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
