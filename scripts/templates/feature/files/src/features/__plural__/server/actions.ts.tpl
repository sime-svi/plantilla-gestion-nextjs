"use server"

import { revalidatePath } from "next/cache"
import {
  create{{Singular}}Schema,
  delete{{Singular}}Schema,
  update{{Singular}}Schema,
} from "@/features/{{plural}}/domain/schemas"
import {
  create{{Singular}},
  delete{{Singular}},
  update{{Singular}},
} from "@/features/{{plural}}/server/service"
import { withAction } from "@/server/with-action"

export const create{{Singular}}Action = withAction(create{{Singular}}Schema, async (input, user) => {
  const created = await create{{Singular}}(user, input)
  revalidatePath("/{{plural}}")
  return created
})

export const update{{Singular}}Action = withAction(update{{Singular}}Schema, async (input, user) => {
  await update{{Singular}}(user, input)
  revalidatePath("/{{plural}}")
  revalidatePath(`/{{plural}}/${input.id}`)
})

export const delete{{Singular}}Action = withAction(delete{{Singular}}Schema, async (input, user) => {
  await delete{{Singular}}(user, input)
  revalidatePath("/{{plural}}")
})
