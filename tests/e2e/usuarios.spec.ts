import { expect, test } from "@playwright/test"
import { ADMIN, signIn, signOut, USUARIO } from "./helpers"

test("un usuario normal no ve la administración", async ({ page }) => {
  await signIn(page, USUARIO.email)

  await expect(page.getByRole("link", { name: "Usuarios" })).toHaveCount(0)
  await page.goto("/usuarios")
  await expect(page.getByText("No se encuentra esta página")).toBeVisible()
})

test("un administrador da de alta un usuario, que ya puede entrar", async ({ page }) => {
  const email = `e2e-${Date.now()}@prueba.local`
  await signIn(page, ADMIN.email)
  await page.goto("/usuarios")

  await page.getByRole("button", { name: "Nuevo usuario" }).click()
  const dialog = page.getByRole("dialog")
  await dialog.getByLabel("Nombre").fill("Persona de prueba")
  await dialog.getByLabel("Correo").fill(email)
  await dialog.getByLabel("Contraseña").fill("clave-de-prueba-1")
  await dialog.getByRole("button", { name: "Crear usuario" }).click()
  await expect(page.getByRole("cell", { name: email })).toBeVisible()

  await signOut(page)
  await signIn(page, email, "clave-de-prueba-1")
  await expect(page.locator('[data-sidebar="footer"]')).toContainText("Persona de prueba")
})

test.describe("en el móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("la lista de usuarios cabe en la pantalla, sin desplazarse a los lados", async ({
    page,
  }) => {
    await signIn(page, ADMIN.email)
    await page.goto("/usuarios")
    await expect(page.getByRole("table")).toBeVisible()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
