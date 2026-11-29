import Button from './Button.jsx';

function pageNumbers(current, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages, current - 1, current, current + 1]);
  return [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
}

export default function CoursePagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Paginación de cursos"
      className="flex flex-col gap-3 border-t border-paper-line pt-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-body-sm text-on-surface-variant tabular-nums">
        Página{' '}
        <span className="font-semibold text-secondary">{page}</span> de{' '}
        <span className="font-semibold text-secondary">{totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          shape="pill"
          icon="chevron_left"
          aria-label="Página anterior"
          className="w-11"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
        />

        {pageNumbers(page, totalPages).map((number, index, list) => {
          const previous = list[index - 1];
          return (
            <span key={number} className="flex items-center gap-2">
              {previous && number - previous > 1 && (
                <span
                  aria-hidden="true"
                  className="text-label-sm text-on-surface-variant"
                >
                  …
                </span>
              )}
              <button
                type="button"
                onClick={() => onPageChange(number)}
                aria-current={number === page ? 'page' : undefined}
                aria-label={`Página ${number}`}
                className={`flex h-11 w-11 items-center justify-center rounded-control text-label-md tabular-nums transition-colors duration-200 ${
                  number === page
                    ? 'bg-primary font-semibold text-on-primary'
                    : 'border border-outline bg-surface text-secondary hover:bg-surface-variant'
                }`}
              >
                {number}
              </button>
            </span>
          );
        })}

        <Button
          variant="secondary"
          size="sm"
          shape="pill"
          icon="chevron_right"
          aria-label="Página siguiente"
          className="w-11"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
        />
      </div>
    </nav>
  );
}
