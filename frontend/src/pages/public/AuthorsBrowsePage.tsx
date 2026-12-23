import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { authorsApi } from '../../api/authors';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';
import { TagChip } from '../../components/ui/TagChip';

export function AuthorsBrowsePage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  const query = useQuery({
    queryKey: ['authors', 'page', page, size],
    queryFn: () => authorsApi.getPage(page, size),
  });

  return (
    <div>
      <EditorialPageHeader
        eyebrow="Directory"
        title="Authors"
        subtitle="Paginated index of catalogued authors."
      />

      {query.error && <ErrorBanner error={query.error} title="Failed to load authors" />}

      {query.isLoading ? (
        <LoadingState />
      ) : (query.data?.content.length ?? 0) === 0 ? (
        <EmptyState title="No authors found" />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Nationality</th>
                  <th className="text-right">Holdings</th>
                </tr>
              </thead>
              <tbody>
                {query.data!.content.map((author) => (
                  <tr key={author.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{author.id}</td>
                    <td className="font-medium">
                      <Link
                        to={`/authors/${author.id}`}
                        className="hover:text-[var(--accent-forest)] underline decoration-[var(--border-hairline)] underline-offset-4"
                      >
                        {author.name}
                      </Link>
                    </td>
                    <td className="font-mono-code text-xs text-[var(--ink-secondary)]">
                      {author.email}
                    </td>
                    <td className="text-[var(--ink-secondary)]">{author.nationality || '—'}</td>
                    <td className="text-right">
                      <Link
                        to={`/authors/${author.id}`}
                        className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline"
                      >
                        View books →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <PaginationBar
            page={query.data!.number}
            totalPages={query.data!.totalPages}
            totalElements={query.data!.totalElements}
            size={size}
            onPageChange={setPage}
            onSizeChange={(s) => {
              setSize(s);
              setPage(0);
            }}
          />
        </>
      )}
    </div>
  );
}

export function AuthorDetailPublicPage() {
  const { id } = useParams();

  const authorQuery = useQuery({
    queryKey: ['authors', 'detail', id],
    queryFn: () => authorsApi.getById(id!),
    enabled: Boolean(id),
    retry: false,
  });

  const booksQuery = useQuery({
    queryKey: ['authors', 'books', id],
    queryFn: () => authorsApi.getBooks(id!),
    enabled: Boolean(id) && authorQuery.isSuccess,
  });

  useApiErrorRedirect(authorQuery.error);

  if (authorQuery.isLoading) return <LoadingState />;
  const author = authorQuery.data;
  if (!author) return null;

  return (
    <div>
      <div className="mb-5">
        <Link
          to="/authors"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Authors</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Author #${author.id}`}
        title={author.name}
        subtitle={`${author.email}${author.nationality ? ` · ${author.nationality}` : ''}`}
      />

      {booksQuery.error && <ErrorBanner error={booksQuery.error} />}
      {booksQuery.isLoading ? (
        <LoadingState message="Loading author's books…" />
      ) : (booksQuery.data?.length ?? 0) === 0 ? (
        <EmptyState title="No books catalogued for this author yet" />
      ) : (
        <div className="public-book-entries-grid bg-[var(--bg-surface)]">
          {booksQuery.data!.map((book) => (
            <article key={book.id} className="public-book-entry-cell space-y-2">
              <h2 className="text-xl font-medium">
                <Link to={`/books/${book.id}`} className="hover:text-[var(--accent-forest)]">
                  {book.title}
                </Link>
              </h2>
              <p className="font-mono-code text-xs text-[var(--ink-muted)]">
                ISBN {book.isbn} · {book.publishedYear} · {book.publisher.name}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {book.genres.map((g) => (
                  <TagChip key={g.id}>{g.name}</TagChip>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
