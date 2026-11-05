import { describe, expect, it } from "vitest"
import { initials } from "@/lib/utils/initials"

describe("initials", () => {
  it("toma la primera letra del primer y del último nombre", () => {
    expect(initials("Ana María López")).toBe("AL")
    expect(initials("ángel ruiz")).toBe("ÁR")
  })

  it("con un solo nombre, una letra", () => {
    expect(initials("Administrador")).toBe("A")
  })

  it("ignora los espacios de sobra", () => {
    expect(initials("  Ana   López  ")).toBe("AL")
  })

  it("sin nombre, un signo de interrogación", () => {
    expect(initials("   ")).toBe("?")
  })
})
