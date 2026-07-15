"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { catalogApi, type Category } from "@/lib/api/catalog"
import { ApiError } from "@/lib/api/errors"
import { categoryFormSchema, type CategoryFormInput } from "@/lib/schemas/catalog"

type CategoryDialogProps = {
  mode: "create" | "edit"
  category?: Category
  trigger?: React.ReactElement
}

export function CategoryDialog({ mode, category, trigger }: CategoryDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const form = useForm<CategoryFormInput>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: category?.name ?? "", sort_order: category?.sort_order },
  })
  const [isActive, setIsActive] = useState(category?.is_active ?? true)

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      form.reset({ name: category?.name ?? "", sort_order: category?.sort_order })
      setIsActive(category?.is_active ?? true)
    }
  }

  const mutation = useMutation({
    mutationFn: (values: CategoryFormInput) =>
      mode === "create"
        ? catalogApi.createCategory(values)
        : catalogApi.updateCategory(category!.id, { ...values, is_active: isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["catalog-tree"] })
      toast.success(mode === "create" ? "Categoría creada" : "Categoría actualizada")
      setOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError ? error.message : "No se pudo guardar la categoría."
      )
    },
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button size="sm" className="gap-1.5">
              <Plus className="size-4" />
              Crear Categoría
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Crear Categoría" : "Editar Categoría"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sort_order"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Orden (opcional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === "" ? undefined : e.target.valueAsNumber
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {mode === "edit" ? (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked === true)}
                />
                Activa
              </label>
            ) : null}
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
                Guardar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
