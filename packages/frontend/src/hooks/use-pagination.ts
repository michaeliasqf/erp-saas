import { useState } from "react";

export function usePagination(defaultPage = 1, defaultLimit = 10) {
  const [page, setPage] = useState(defaultPage);
  const [limit, setLimit] = useState(defaultLimit);
  const [totalItems, setTotalItems] = useState(0);

  const totalPages = Math.ceil(totalItems / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  const goToPage = (newPage: number) => {
    if (newPage >= 1 && newPage <= Math.max(totalPages, 1)) {
      setPage(newPage);
    }
  };

  const nextPage = () => {
    if (hasNextPage) {
      setPage(page + 1);
    }
  };

  const prevPage = () => {
    if (hasPrevPage) {
      setPage(page - 1);
    }
  };

  const reset = () => {
    setPage(defaultPage);
    setLimit(defaultLimit);
    setTotalItems(0);
  };

  const updateTotal = (total: number) => {
    setTotalItems(total);
    const maxPage = Math.ceil(total / limit);
    if (page > maxPage && maxPage > 0) {
      setPage(maxPage);
    }
  };

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage,
    hasPrevPage,
    setPage: goToPage,
    setLimit,
    setTotalItems: updateTotal,
    goToPage,
    nextPage,
    prevPage,
    reset,
    updateTotal,
  };
}

export type UsePaginationReturn = ReturnType<typeof usePagination>;
