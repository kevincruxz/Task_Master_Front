"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Task, CreateTaskRequest, UpdateTaskRequest } from "@/types/task"

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
  onSubmit: (data: CreateTaskRequest | UpdateTaskRequest) => void
}

export function TaskFormDialog({ open, onOpenChange, task, onSubmit }: TaskFormDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const isEditing = !!task

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description)
    } else {
      setTitle("")
      setDescription("")
    }
  }, [task])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsLoading(true)

    try {
      if (isEditing && task) {
        const updateData: UpdateTaskRequest = {
          id: task.id,
          title: title.trim(),
          description: description.trim(),
        }
        onSubmit(updateData)
      } else {
        const createData: CreateTaskRequest = {
          title: title.trim(),
          description: description.trim(),
        }
        onSubmit(createData)
      }

      // Reset form
      setTitle("")
      setDescription("")
      onOpenChange(false)
    } catch (error) {
      console.error("Error submitting task:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setTitle("")
    setDescription("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Tarea" : "Nueva Tarea"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Modifica los detalles de tu tarea." : "Crea una nueva tarea para mantenerte organizado."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium">
                Título *
              </Label>
              <Input
                id="title"
                placeholder="Ej: Completar informe mensual"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Descripción
              </Label>
              <Textarea
                id="description"
                placeholder="Describe los detalles de tu tarea..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-input border-border focus:ring-primary min-h-[100px] resize-none"
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isLoading}>
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={isLoading || !title.trim()}
            >
              {isLoading ? "Guardando..." : isEditing ? "Actualizar" : "Crear Tarea"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
