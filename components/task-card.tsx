"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, Edit, Trash2, Calendar } from "lucide-react"
import type { Task } from "@/types/task"

interface TaskCardProps {
  task: Task
  onToggleComplete?: (taskId: string) => void
  onEdit?: (task: Task) => void
  onDelete?: (taskId: string) => void
}

export function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <Card className="bg-card hover:shadow-md transition-shadow duration-200 border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto hover:bg-transparent"
              onClick={() => onToggleComplete?.(task.id)}
            >
              {task.completed ? (
                <CheckCircle className="w-5 h-5 text-primary" />
              ) : (
                <Circle className="w-5 h-5 text-muted-foreground hover:text-primary" />
              )}
            </Button>
            <div className="flex-1 min-w-0">
              <h3
                className={`font-semibold text-card-foreground leading-tight ${
                  task.completed ? "line-through text-muted-foreground" : ""
                }`}
              >
                {task.title}
              </h3>
              <div className="flex items-center mt-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3 mr-1" />
                <span>Creado: {formatDate(task.createdAt)}</span>
              </div>
            </div>
          </div>
          <Badge variant={task.completed ? "secondary" : "default"} className="ml-2">
            {task.completed ? "Completada" : "Pendiente"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {task.description && (
          <p
            className={`text-sm mb-4 ${task.completed ? "text-muted-foreground line-through" : "text-card-foreground"}`}
          >
            {task.description}
          </p>
        )}

        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit?.(task)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Edit className="w-4 h-4" />
            <span className="sr-only">Editar</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete?.(task.id)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            <span className="sr-only">Eliminar</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
