"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  id: string;
  header: string;
  accessorKey?: keyof T | (string & {});
  cell?: (row: { row: { original: T; index: number } }) => React.ReactNode;
  enableSorting?: boolean;
}

export interface Action<T> {
  label: string;
  onClick: (row: T) => void;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  totalItems?: number;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onSort?: (columnId: string, direction: "asc" | "desc") => void;
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  emptyMessage?: string;
  actions?: Action<T>[];
  onAdd?: () => void;
  addButtonText?: string;
  rowKey?: keyof T;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  totalItems = 0,
  currentPage = 1,
  totalPages = 1,
  pageSize = 10,
  onPageChange,
  onSort,
  sortColumn,
  sortDirection,
  emptyMessage = "No data available",
  actions = [],
  onAdd,
  addButtonText = "Add New",
  rowKey = "id" as keyof T,
}: DataTableProps<T>) {
  const [localSortColumn, setLocalSortColumn] = useState<string | undefined>(sortColumn);
  const [localSortDirection, setLocalSortDirection] = useState<"asc" | "desc" | undefined>(sortDirection);

  const handleSort = (columnId: string) => {
    let newDirection: "asc" | "desc" = "asc";
    if (localSortColumn === columnId) {
      if (localSortDirection === "asc") {
        newDirection = "desc";
      } else if (localSortDirection === "desc") {
        setLocalSortColumn(undefined);
        setLocalSortDirection(undefined);
        onSort?.(columnId, "asc");
        return;
      }
    }
    setLocalSortColumn(columnId);
    setLocalSortDirection(newDirection);
    onSort?.(columnId, newDirection);
  };

  const getCellValue = (row: T, accessorKey?: string) => {
    if (!accessorKey) return "";
    const keys = accessorKey.split(".");
    let value: any = row;
    for (const key of keys) {
      value = value?.[key];
    }
    return value ?? "";
  };

  const getSortIcon = (columnId: string) => {
    if (localSortColumn !== columnId) {
      return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
    }
    if (localSortDirection === "asc") {
      return <ArrowUpDown className="h-4 w-4 text-primary-600 dark:text-primary-400" />;
    }
    return <ArrowUpDown className="h-4 w-4 text-primary-600 dark:text-primary-400 rotate-180" />;
  };

  const renderSkeleton = () => (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          {columns.map((_, j) => (
            <TableCell key={j}>
              <Skeleton className="h-5 w-full" />
            </TableCell>
          ))}
          {actions.length > 0 && (
            <TableCell>
              <Skeleton className="h-8 w-20" />
            </TableCell>
          )}
        </TableRow>
      ))}
    </>
  );

  return (
    <div className="space-y-4">
      {(onAdd || totalItems > 0) && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {loading ? "Loading..." : `Showing ${data.length} of ${totalItems} items`}
          </p>
          {onAdd && (
            <Button onClick={onAdd} size="sm">
              <Plus className="mr-2 h-4 w-4" />
              {addButtonText}
            </Button>
          )}
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={cn(
                    column.enableSorting !== false && "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                  onClick={() => column.enableSorting !== false && handleSort(column.id)}
                >
                  <div className="flex items-center gap-1">
                    {column.header}
                    {column.enableSorting !== false && getSortIcon(column.id)}
                  </div>
                </TableHead>
              ))}
              {actions.length > 0 && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              renderSkeleton()
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                  className="h-24 text-center"
                >
                  <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                    <p>{emptyMessage}</p>
                    {onAdd && (
                      <Button variant="outline" size="sm" className="mt-2" onClick={onAdd}>
                        <Plus className="mr-2 h-4 w-4" />
                        {addButtonText}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, index) => (
                <TableRow key={String(row[rowKey] ?? index)}>
                  {columns.map((column) => (
                    <TableCell key={column.id}>
                      {column.cell
                        ? column.cell({ row: { original: row, index } })
                        : String(getCellValue(row, column.accessorKey as string))}
                    </TableCell>
                  ))}
                  {actions.length > 0 && (
                    <TableCell className="text-right">
                      {actions.length === 1 ? (
                        <Button
                          variant={actions[0].variant || "ghost"}
                          size="sm"
                          onClick={() => actions[0].onClick(row)}
                        >
                          {actions[0].label}
                        </Button>
                      ) : (
                        <div className="flex justify-end gap-2">
                          {actions.map((action, i) => (
                            <Button
                              key={i}
                              variant={action.variant || "ghost"}
                              size="sm"
                              onClick={() => action.onClick(row)}
                            >
                              {action.label}
                            </Button>
                          ))}
                        </div>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange?.(1)}
              disabled={currentPage <= 1}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange?.(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange?.(totalPages)}
              disabled={currentPage >= totalPages}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
