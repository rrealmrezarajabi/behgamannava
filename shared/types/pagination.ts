export type PaginationParams = {
  page: number;
  pageSize: number;
};

export type PaginationMeta = PaginationParams & {
  total: number;
  totalPages: number;
};

export type PaginatedResult<T> = PaginationMeta & {
  items: T[];
};
