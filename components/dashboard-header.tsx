"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth-context"
import { LogOut, Plus } from "lucide-react"

interface DashboardHeaderProps {
  onCreateTask?: () => void
}

export function DashboardHeader({ onCreateTask }: DashboardHeaderProps) {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-foreground">TaskOrganizer</h1>
          <div className="hidden md:block text-muted-foreground">|</div>
          <div className="hidden md:block">
            <p className="text-sm text-muted-foreground">Panel de Control</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button onClick={onCreateTask} className="bg-primary hover:bg-primary/90 text-primary-foreground" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Nueva Tarea
          </Button>

          <div className="flex items-center space-x-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <Avatar className="h-8 w-8">
              <AvatarImage src="/placeholder.svg" alt={user?.name} />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" />
              <span className="sr-only">Cerrar Sesión</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
