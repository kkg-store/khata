"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  SlidersHorizontal,
} from "lucide-react";

export interface ColumnDef<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  pageSize?: number;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  pageSize = 10,
  onRowClick,
  className = "",
}: DataTableProps<T>) {
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  // Sorting
  const sortedData = [...data].sort((a, b) => {
    if (!sortKey) return 0;
    const aVal = a[sortKey];
    const bVal = b[sortKey];
    if (aVal === bVal) return 0;
    if (aVal > bVal) return sortAsc ? 1 : -1;
    return sortAsc ? -1 : 1;
  });

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = sortedData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const rowHeight = density === "comfortable" ? "py-3.5" : "py-2";

  return (
    <div className={`flex flex-col gap-3 w-full ${className}`}>
      {/* Controls Bar: Density Switcher & Total Counter */}
      <div className="flex items-center justify-between text-xs text-[var(--kkgs-slate)]">
        <span className="font-medium">
          Showing {paginatedData.length} of {data.length} records
        </span>

        <div className="flex items-center gap-1.5 bg-white border border-[var(--line)] rounded-[8px] p-0.5">
          <button
            type="button"
            onClick={() => setDensity("comfortable")}
            className={`px-2.5 py-1 rounded-[6px] font-semibold transition ${
              density === "comfortable"
                ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)]"
                : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
            }`}
          >
            Comfortable
          </button>
          <button
            type="button"
            onClick={() => setDensity("compact")}
            className={`px-2.5 py-1 rounded-[6px] font-semibold transition ${
              density === "compact"
                ? "bg-[var(--accent-soft)] text-[var(--kkgs-pine)]"
                : "text-[var(--kkgs-slate)] hover:text-[var(--kkgs-pine)]"
            }`}
          >
            Compact
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-[12px] border border-[var(--line)] bg-white shadow-sm">
        <table className="w-full text-start text-xs sm:text-sm border-collapse">
          {/* Sticky Header */}
          <thead className="bg-[var(--muted-bg)] text-[var(--kkgs-pine)] border-b border-[var(--line)] sticky top-0 z-10">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && toggleSort(col.key)}
                  className={`px-4 py-3 text-start font-semibold select-none ${
                    col.sortable ? "cursor-pointer hover:bg-[var(--accent-soft)]" : ""
                  }`}
                >
                  <div className="inline-flex items-center gap-1">
                    <span>{col.header}</span>
                    {col.sortable && <ChevronsUpDown className="h-3.5 w-3.5 opacity-60" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--line)]">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-xs text-[var(--kkgs-slate)]"
                >
                  No records to display.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-colors ${
                    onRowClick ? "cursor-pointer hover:bg-[var(--paper)]" : ""
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 ${rowHeight} text-[var(--kkgs-pine)] tabular-nums`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-[var(--kkgs-slate)]">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="p-1.5 rounded-[8px] border border-[var(--line)] bg-white disabled:opacity-40 min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-[var(--paper)]"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="p-1.5 rounded-[8px] border border-[var(--line)] bg-white disabled:opacity-40 min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-[var(--paper)]"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
