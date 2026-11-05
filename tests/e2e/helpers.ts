import { expect, type Page } from "@playwright/test"

/** Usuarios de prisma/seed.ts, que global-setup.ts carga antes de cada ejecución. */
export const PASSWORD = "plantilla-dev"
export const ADMIN = { email: "admin@plantilla.local", name: "Admin de pruebas" }
export const USUARIO = { email: "usuario@plantilla.local", name: "Usuario de pruebas" }

/** Rellena y envía el formulario de entrada de la página en la que ya se está. */
export async function submitSignIn(page: Page, email: string, password = PASSWORD): Promise<void> {
  // Hasta que no carga el JavaScript, el formulario no lo gestiona la aplicación: se espera a que
  // la página termine de cargar antes de escribir.
  await page.waitForLoadState("networkidle")
  await page.getByLabel("Correo").fill(email)
  await page.getByLabel("Contraseña").fill(password)
  await page.getByRole("button", { name: "Entrar" }).click()
}

/** Entra con un usuario y espera a estar dentro. */
export async function signIn(page: Page, email: string, password = PASSWORD): Promise<void> {
  await page.goto("/login")
  await submitSignIn(page, email, password)
  await expect(page).not.toHaveURL(/\/login/)
}

/** Sale desde el menú de usuario del pie de la barra lateral. */
export async function signOut(page: Page): Promise<void> {
  await page.locator('[data-sidebar="footer"]').getByRole("button").click()
  await page.getByRole("menuitem", { name: "Salir" }).click()
  await expect(page).toHaveURL(/\/login/)
}
