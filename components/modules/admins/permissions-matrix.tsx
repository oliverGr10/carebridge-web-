"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { navSections } from "@/lib/nav/modules"
import type { AdminPermission } from "@/lib/api/admins"

type Action = "can_view" | "can_create" | "can_edit" | "can_delete"

const ACTIONS: { key: Action; label: string }[] = [
  { key: "can_view", label: "Ver" },
  { key: "can_create", label: "Crear" },
  { key: "can_edit", label: "Editar" },
  { key: "can_delete", label: "Eliminar" },
]

type PermissionsMatrixProps = {
  value: AdminPermission[]
  onChange: (value: AdminPermission[]) => void
  disabled?: boolean
}

function emptyPermission(module: string): AdminPermission {
  return {
    module,
    can_view: false,
    can_create: false,
    can_edit: false,
    can_delete: false,
  }
}

export function PermissionsMatrix({
  value,
  onChange,
  disabled,
}: PermissionsMatrixProps) {
  function getPermission(module: string): AdminPermission {
    return value.find((p) => p.module === module) ?? emptyPermission(module)
  }

  function toggle(module: string, action: Action, checked: boolean) {
    const current = getPermission(module)
    const updated = { ...current, [action]: checked }
    const rest = value.filter((p) => p.module !== module)
    onChange([...rest, updated])
  }

  function toggleRow(module: string, checked: boolean) {
    const rest = value.filter((p) => p.module !== module)
    onChange([
      ...rest,
      {
        module,
        can_view: checked,
        can_create: checked,
        can_edit: checked,
        can_delete: checked,
      },
    ])
  }

  return (
    <div className="space-y-6">
      {navSections.map((section) => {
        const items = section.items.filter(
          (item, i, arr) =>
            arr.findIndex((x) => x.moduleCode === item.moduleCode) === i
        )
        return (
        <div key={section.label} className="space-y-2">
          <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            {section.label}
          </h3>
          <div className="bg-card overflow-x-auto rounded-md border dark:bg-card/80">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-b">
                  <th className="px-3 py-2 text-left font-medium">Módulo</th>
                  {ACTIONS.map((action) => (
                    <th
                      key={action.key}
                      className="px-3 py-2 text-center font-medium"
                    >
                      {action.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const permission = getPermission(item.moduleCode)
                  const allChecked =
                    permission.can_view &&
                    permission.can_create &&
                    permission.can_edit &&
                    permission.can_delete
                  return (
                    <tr key={item.moduleCode} className="border-b last:border-0">
                      <td className="px-3 py-2">
                        <label className="flex items-center gap-2">
                          <Checkbox
                            checked={allChecked}
                            disabled={disabled}
                            onCheckedChange={(checked) =>
                              toggleRow(item.moduleCode, checked === true)
                            }
                          />
                          <item.icon className="text-muted-foreground size-4" />
                          {item.label}
                        </label>
                      </td>
                      {ACTIONS.map((action) => (
                        <td key={action.key} className="px-3 py-2 text-center">
                          <Checkbox
                            checked={permission[action.key]}
                            disabled={disabled}
                            onCheckedChange={(checked) =>
                              toggle(item.moduleCode, action.key, checked === true)
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
        )
      })}
    </div>
  )
}
