import { HouseIcon, UsersIcon } from "lucide-react"
import type { Route } from "next"
import { describe, expect, it } from "vitest"
import { type NavGroup, isActivePath, visibleNavigation } from "@/config/navigation"

// Rutas de ejemplo: los tests no dependen de que existan en la aplicación.
const groups: NavGroup[] = [
  {
    label: "General",
    items: [
      { title: "Inicio", href: "/" as Route, icon: HouseIcon },
      { title: "Clientes", href: "/clientes" as Route, icon: UsersIcon },
    ],
  },
  {
    label: "Administración",
    items: [{ title: "Usuarios", href: "/usuarios" as Route, icon: UsersIcon, adminOnly: true }],
  },
]

describe("visibleNavigation", () => {
  it("el administrador lo ve todo", () => {
    expect(visibleNavigation(groups, "admin")).toEqual(groups)
  })

  it("un usuario no ve los enlaces de administración, y el grupo vacío desaparece", () => {
    const visible = visibleNavigation(groups, "user")
    expect(visible.map((group) => group.label)).toEqual(["General"])
    expect(visible[0]?.items.map((item) => item.title)).toEqual(["Inicio", "Clientes"])
  })
})

describe("isActivePath", () => {
  it("la raíz solo está activa en la raíz", () => {
    expect(isActivePath("/", "/")).toBe(true)
    expect(isActivePath("/clientes", "/")).toBe(false)
  })

  it("una sección está activa en ella y en sus subpáginas", () => {
    expect(isActivePath("/clientes", "/clientes")).toBe(true)
    expect(isActivePath("/clientes/42", "/clientes")).toBe(true)
  })

  it("no confunde secciones que empiezan igual", () => {
    expect(isActivePath("/clientes-potenciales", "/clientes")).toBe(false)
  })
})
