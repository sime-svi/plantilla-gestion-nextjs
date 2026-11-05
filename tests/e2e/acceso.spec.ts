import { expect, test } from "@playwright/test"
import { ADMIN, signIn, signOut, submitSignIn } from "./helpers"

test("sin sesión, una página protegida lleva a entrar y, después, vuelve a ella", async ({
  page,
}) => {
  await page.goto("/usuarios")
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fusuarios/)

  await submitSignIn(page, ADMIN.email)

  await expect(page).toHaveURL(/\/usuarios$/)
  await expect(page.getByRole("heading", { name: "Usuarios" })).toBeVisible()
})

test("con una contraseña equivocada no entra y lo dice", async ({ page }) => {
  await page.goto("/login")

  await submitSignIn(page, ADMIN.email, "no-es-esta")

  // Next tiene su propia alerta (anuncia los cambios de página a los lectores de pantalla): se
  // busca la del formulario por su texto.
  await expect(
    page.getByRole("alert").filter({ hasText: "Correo o contraseña incorrectos." }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/login/)
})

test("salir cierra la sesión", async ({ page }) => {
  await signIn(page, ADMIN.email)

  await signOut(page)
  await page.goto("/")

  await expect(page).toHaveURL(/\/login/)
})

test("si se pulsa Entrar antes de que cargue la página, la contraseña no acaba en la dirección", async ({
  page,
}) => {
  // Sin el JavaScript de la aplicación, el formulario se envía como un formulario HTML corriente:
  // es lo que pasa con una conexión lenta si se pulsa antes de que termine de cargar.
  await page.route("**/_next/static/**/*.js", (route) => route.abort())
  await page.goto("/login")

  await page.getByLabel("Correo").fill(ADMIN.email)
  await page.getByLabel("Contraseña").fill("secreto-de-prueba")
  await page.getByRole("button", { name: "Entrar" }).click()
  await page.waitForLoadState()

  expect(page.url()).not.toContain("secreto-de-prueba")
})
