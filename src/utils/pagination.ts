export function pagination(total: number, requestedPage: number, pageSize = 8) {
  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 8;
  const totalPages = Math.ceil(count / size);
  const page = Math.min(
    Math.max(1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1),
    Math.max(1, totalPages),
  );
  return {
    page,
    pageSize: size,
    totalPages,
    start: count === 0 ? 0 : (page - 1) * size + 1,
    end: Math.min(count, page * size),
    total: count,
  };
}
