"use client"

import { useEffect, useRef, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { Bell } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { NavLink } from "@/components/shared/nav-link"
import {
  notificationsMineApi,
  type MyNotification,
} from "@/lib/api/notifications-mine"
import {
  typeBadgeClass,
  typeIcon,
} from "@/components/modules/notifications/notification-type"
import {
  playNotificationChime,
  unlockNotificationAudio,
} from "@/lib/audio/notification-chime"
import { cn } from "@/lib/utils"

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const previousCountRef = useRef<number | null>(null)

  useEffect(() => {
    const unlock = () => unlockNotificationAudio()
    document.addEventListener("pointerdown", unlock, { once: true })
    document.addEventListener("keydown", unlock, { once: true })
    return () => {
      document.removeEventListener("pointerdown", unlock)
      document.removeEventListener("keydown", unlock)
    }
  }, [])

  const { data: unreadCount } = useQuery({
    queryKey: ["notifications-mine-unread-count"],
    queryFn: () => notificationsMineApi.unreadCount(),
    refetchInterval: 30000,
  })

  useEffect(() => {
    if (!unreadCount) return
    if (
      previousCountRef.current !== null &&
      unreadCount.count > previousCountRef.current
    ) {
      playNotificationChime()
    }
    previousCountRef.current = unreadCount.count
  }, [unreadCount])

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications-mine-list"],
    queryFn: () => notificationsMineApi.list({ limit: 10 }),
    enabled: open,
  })

  const markRead = useMutation({
    mutationFn: (recipientId: string) => notificationsMineApi.markRead(recipientId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications-mine-unread-count"] })
      await queryClient.invalidateQueries({ queryKey: ["notifications-mine-list"] })
    },
  })

  const count = unreadCount?.count ?? 0

  function handleItemClick(item: MyNotification) {
    if (!item.is_read) markRead.mutate(item.recipient_id)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" className="relative" />
        }
      >
        <Bell className="size-5" />
        {count > 0 ? (
          <Badge className="absolute -top-1 -right-1 h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
            {count > 9 ? "9+" : count}
          </Badge>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-0 text-foreground"
        align="end"
      >
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="text-sm font-medium">Notificaciones</span>
          <NavLink
            href="/notificaciones"
            className="text-xs text-muted-foreground hover:underline"
            onClick={() => setOpen(false)}
          >
            Ver todas
          </NavLink>
        </div>
        <div className="scrollbar-hidden max-h-96 overflow-y-auto p-1.5">
          {isLoading ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              Cargando…
            </p>
          ) : !notifications || notifications.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              No tienes notificaciones.
            </p>
          ) : (
            notifications.map((item) => {
              const Icon = typeIcon(item.type)
              const content = (
                <div
                  className={cn(
                    "relative flex gap-3 rounded-lg p-2.5 text-sm transition-colors hover:bg-accent/60",
                    !item.is_read && "bg-primary/5"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full border",
                      typeBadgeClass(item.type)
                    )}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="font-medium">{item.title}</p>
                    <p className="line-clamp-2 text-muted-foreground">
                      {item.message}
                    </p>
                    <span
                      className={cn(
                        "text-xs",
                        !item.is_read
                          ? "font-medium text-primary"
                          : "text-muted-foreground"
                      )}
                    >
                      {formatDistanceToNow(new Date(item.created_at), {
                        addSuffix: true,
                        locale: es,
                      })}
                    </span>
                  </div>
                  {!item.is_read ? (
                    <span className="absolute top-3 right-2.5 size-2 shrink-0 rounded-full bg-primary" />
                  ) : null}
                </div>
              )

              return item.related_order_id ? (
                <NavLink
                  key={item.recipient_id}
                  href={`/ordenes/${item.related_order_id}`}
                  onClick={() => {
                    handleItemClick(item)
                    setOpen(false)
                  }}
                >
                  {content}
                </NavLink>
              ) : (
                <button
                  key={item.recipient_id}
                  type="button"
                  className="w-full text-left"
                  onClick={() => handleItemClick(item)}
                >
                  {content}
                </button>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
