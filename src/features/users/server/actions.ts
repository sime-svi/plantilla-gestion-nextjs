"use server"

import { revalidatePath } from "next/cache"
import {
  createUserSchema,
  resetUserPasswordSchema,
  setUserActiveSchema,
  updateUserSchema,
} from "@/features/users/domain/schemas"
import {
  createUser,
  resetUserPassword,
  setUserActive,
  updateUser,
} from "@/features/users/server/service"
import { withAction } from "@/server/with-action"

export const createUserAction = withAction(createUserSchema, async (input, user) => {
  const created = await createUser(user, input)
  revalidatePath("/usuarios")
  return created
})

export const updateUserAction = withAction(updateUserSchema, async (input, user) => {
  await updateUser(user, input)
  revalidatePath("/usuarios")
})

export const setUserActiveAction = withAction(setUserActiveSchema, async (input, user) => {
  await setUserActive(user, input)
  revalidatePath("/usuarios")
})

export const resetUserPasswordAction = withAction(resetUserPasswordSchema, async (input, user) => {
  await resetUserPassword(user, input)
})
