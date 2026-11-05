// Hook de Claude Code (PostToolUse en Write y Edit, ver .claude/settings.json): formatea con
// Prettier el archivo que Claude acaba de escribir o editar, como haría `pnpm format`. Si Prettier
// no trata ese tipo de archivo, o está en .prettierignore, no hace nada.
//
// Nunca bloquea a Claude: si Prettier falla (por ejemplo, porque el archivo aún tiene un error de
// sintaxis a medio editar), lo deja dicho y sigue. Los errores de verdad los encuentra `pnpm check`.
import { execFileSync } from "node:child_process"
import path from "node:path"

let raw = ""
for await (const chunk of process.stdin) raw += chunk

const input = JSON.parse(raw || "{}")
const file = input.tool_response?.filePath ?? input.tool_input?.file_path
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

// Solo los archivos del proyecto: Claude también escribe fuera (memoria, archivos temporales).
if (typeof file === "string" && path.resolve(file).startsWith(projectDir + path.sep)) {
  const prettier = path.join(projectDir, "node_modules", "prettier", "bin", "prettier.cjs")
  try {
    execFileSync(
      process.execPath,
      [prettier, "--write", "--ignore-unknown", "--log-level", "warn", file],
      {
        cwd: projectDir,
        stdio: ["ignore", "ignore", "pipe"],
      },
    )
  } catch {
    console.error(`Prettier no ha podido formatear ${path.relative(projectDir, file)}`)
  }
}
