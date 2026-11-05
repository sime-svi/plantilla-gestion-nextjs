import Link from "next/link"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { {{Singular}}ListItemDto } from "@/features/{{plural}}/domain/types"

export function {{Plural}}Table({ items }: { items: {{Singular}}ListItemDto[] }) {
  return (
    // overflow-hidden también encoge la caja al ancho de la página: sin él, en el móvil crece hasta
    // el ancho de la tabla y ensancha la página entera en lugar de desplazar la tabla dentro.
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">
                <Link href={`/{{plural}}/${item.id}`} className="underline-offset-4 hover:underline">
                  {item.nombre}
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
