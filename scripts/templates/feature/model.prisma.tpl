
model {{Singular}} {
  id        String    @id @default(uuid(7)) @db.Uuid
  nombre    String
  notas     String?
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(3)

  @@map("{{table}}")
}
