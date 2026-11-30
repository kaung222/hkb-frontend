import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetServiceAuditHistory } from "@/api/service/service.query";
import { ServiceChangeHistory } from "@/types/service";
import { format, isValid, parseISO } from "date-fns";

interface Props {
  serviceId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ignoredFields = new Set(["id", "createdAt", "updatedAt", "updatedBy"]);

const fieldLabels: Record<string, string> = {
  branchId: "Branch",
  username: "Customer name",
  imeiNumber: "IMEI",
  dueDate: "Due date",
  paidAmount: "Paid amount",
  retrievedDate: "Retrieved date",
  purchasedDate: "Purchase date",
  customerId: "Customer",
};

const isDateField = (field: string) => field.toLowerCase().includes("date");

const parseDate = (value: unknown) => {
  if (typeof value !== "string" || !value) return null;
  const date = parseISO(value);
  return isValid(date) ? date : null;
};

const valuesEqual = (field: string, left: unknown, right: unknown) => {
  if (left === null || left === undefined || left === "") {
    return right === null || right === undefined || right === "";
  }

  if (isDateField(field)) {
    const leftDate = parseDate(left);
    const rightDate = parseDate(right);
    if (leftDate && rightDate) {
      return format(leftDate, "yyyy-MM-dd") === format(rightDate, "yyyy-MM-dd");
    }
  }

  if (typeof left !== "object" && typeof right !== "object") {
    return String(left) === String(right);
  }

  return JSON.stringify(left) === JSON.stringify(right);
};

const formatValue = (field: string, value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (isDateField(field)) {
    const date = parseDate(value);
    if (date) {
      const includeTime = field === "retrievedDate";
      return format(
        date,
        includeTime ? "MMM d, yyyy 'at' h:mm a" : "MMM d, yyyy",
      );
    }
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "object" && item !== null && "name" in item) {
          const part = item as { name: string; price?: number };
          return `${part.name}${part.price !== undefined ? ` (${part.price} Ks)` : ""}`;
        }
        return String(item);
      })
      .join(", ");
  }
  if (typeof value === "object") return JSON.stringify(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).replace(/_/g, " ");
};

const getChanges = (history: ServiceChangeHistory) => {
  const before = history.beforeData || {};
  const after = history.afterData || {};
  return Array.from(new Set([...Object.keys(before), ...Object.keys(after)]))
    .filter((field) => !ignoredFields.has(field))
    .filter((field) => !valuesEqual(field, before[field], after[field]))
    .map((field) => ({
      field,
      before: before[field],
      after: after[field],
    }));
};

export default function ServiceChangeHistoryDialog({
  serviceId,
  open,
  onOpenChange,
}: Props) {
  const { data, isLoading, isError } = useGetServiceAuditHistory(
    serviceId,
    open,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-5xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Service change history</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <p className="py-8 text-center text-muted-foreground">Loading...</p>
        ) : isError ? (
          <p className="py-8 text-center text-destructive">
            Failed to load service history.
          </p>
        ) : !data?.length ? (
          <p className="py-8 text-center text-muted-foreground">
            No recorded changes yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-muted/80 backdrop-blur">
                <TableRow>
                  <TableHead className="min-w-44">Changed at</TableHead>
                  <TableHead className="min-w-36">Changed by</TableHead>
                  <TableHead className="min-w-36">Field</TableHead>
                  <TableHead className="min-w-52">Before</TableHead>
                  <TableHead className="min-w-52">After</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.flatMap((history) => {
                  const changes = getChanges(history);
                  const rows = changes.length
                    ? changes
                    : [{ field: "—", before: null, after: null }];

                  return rows.map((change, index) => (
                    <TableRow
                      key={`${history.id}-${change.field}`}
                      className={index === 0 ? "border-t-2" : "border-t-0"}
                    >
                      {index === 0 && (
                        <>
                          <TableCell
                            rowSpan={rows.length}
                            className="whitespace-nowrap align-top font-medium"
                          >
                            {format(
                              new Date(history.createdAt),
                              "MMM d, yyyy 'at' h:mm a",
                            )}
                            <div className="mt-1 text-xs font-normal capitalize text-muted-foreground">
                              {history.action}
                            </div>
                          </TableCell>
                          <TableCell
                            rowSpan={rows.length}
                            className="align-top"
                          >
                            <div className="font-medium">
                              {history.changedByName}
                            </div>
                            <div className="text-xs capitalize text-muted-foreground">
                              {history.changedByRole}
                            </div>
                          </TableCell>
                        </>
                      )}
                      <TableCell className="font-medium capitalize">
                        {fieldLabels[change.field] ||
                          change.field.replace(/([A-Z])/g, " $1")}
                      </TableCell>
                      <TableCell className="max-w-72 break-words text-muted-foreground">
                        {formatValue(change.field, change.before)}
                      </TableCell>
                      <TableCell className="max-w-72 break-words">
                        {formatValue(change.field, change.after)}
                      </TableCell>
                    </TableRow>
                  ));
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
