import type { CurrentUser, Role } from "@/lib/current-user"
import { createUserWithPassword } from "@/server/auth/accounts"

export const TEST_PASSWORD = "contraseña-de-prueba"

let sequence = 0

type TestUserInput = {
  name?: string
  email?: string
  role?: Role
  password?: string
}

/** Crea un usuario de verdad, con su contraseña, y lo devuelve como lo vería la aplicación. */
export async function createTestUser(overrides: TestUserInput = {}): Promise<CurrentUser> {
  sequence += 1
  const input = {
    name: `Usuario ${sequence}`,
    email: `usuario${sequence}@prueba.local`,
    role: "user" as Role,
    password: TEST_PASSWORD,
    ...overrides,
  }
  const { id } = await createUserWithPassword(input)
  return { id, name: input.name, email: input.email, role: input.role }
}
