import { ROLE_LABELS, ROLES } from "@/lib/current-user"

/** Opciones del selector de rol, con su nombre en castellano. */
export const roleOptions = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))
