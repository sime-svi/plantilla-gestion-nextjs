import { DetailItem, DetailList } from "@/components/shared/detail-list"
import { Card, CardContent } from "@/components/ui/card"
import type { {{Singular}}Dto } from "@/features/{{plural}}/domain/types"
import { formatDate, formatDateTime } from "@/lib/utils/format"

/** Los datos de la ficha. El nombre ya es el título de la página. */
export function {{Singular}}Detail({ item }: { item: {{Singular}}Dto }) {
  return (
    <Card>
      <CardContent>
        <DetailList>
          <DetailItem label="Notas">
            {item.notas ? <span className="whitespace-pre-line">{item.notas}</span> : null}
          </DetailItem>
          <DetailItem label="Alta">{formatDate(item.createdAt)}</DetailItem>
          <DetailItem label="Última modificación">{formatDateTime(item.updatedAt)}</DetailItem>
        </DetailList>
      </CardContent>
    </Card>
  )
}
