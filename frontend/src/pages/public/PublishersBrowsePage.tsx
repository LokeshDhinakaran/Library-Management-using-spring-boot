import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { publishersApi } from '../../api/publishers';
import { booksApi } from '../../api/books';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function PublishersBrowsePage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  const query = useQuery({
    queryKey: ['publishers', 'page', page, size],
    queryFn: () => publishersApi.getPage(page, size),
  });

  return (
    <div>
      <EditorialPageHeader
        eyebrow="Imprints"
        title="Publishers"
        subtitle="Paginated index of publishing houses represented in the library catalogue."
      />

      {query.error && <ErrorBanner error={query.error} title="Failed to load publishers" />}
      {query.isLoading ? (
        <LoadingState />
      ) : (query.data?.content.length ?? 0) === 0 ? (
        <EmptyState title="No publishers found" />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>City</th>
                  <th className="text-right">Books</th>
                </tr>
              </thead>
              <tbody>
                {query.data!.content.map((pub) => (
                  <tr key={pub.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{pub.id}</td>
                    <td className="font-medium">
                      <Link
                        to={`/publishers/${pub.id}`}
                        className="hover:text-[var(--accent-forest)] underline decoration-[var(--border-hairline)] underline-offset-4"
                      >
                        {pub.name}
                      </Link>
                    </td>
                    <td className="text-[var(--ink-secondary)]">{pub.city || '—'}</td>
                    <td className="text-right">
                      <Link
                        to={`/publishers/${pub.id}`}
                        className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline"
                      >
                        View holdings →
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

export function PublisherDetailPublicPage() {
  const { id } = useParams();

  const pubQuery = useQuery({
    queryKey: ['publishers', 'detail', id],
    queryFn: () => publishersApi.getById(id!),
    enabled: Boolean(id),
    retry: false,
  });

  const booksQuery = useQuery({
    queryKey: ['books', 'by-publisher', id],
    queryFn: () => booksApi.getByPublisher(id!),
    enabled: Boolean(id) && pubQuery.isSuccess,
  });

  useApiErrorRedirect(pubQuery.error);

  if (pubQuery.isLoading) return <LoadingState />;
  const pub = pubQuery.data;
  if (!pub) return null;

  return (
    <div>
      <div className="mb-5">
        <Link
          to="/publishers"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Publishers</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Publisher #${pub.id}`}
        title={pub.name}
        subtitle={pub.city ? `City: ${pub.city}` : undefined}
      />

      {booksQuery.error && <ErrorBanner error={booksQuery.error} />}
      {booksQuery.isLoading ? (
        <LoadingState message="Loading publisher holdings…" />
      ) : (booksQuery.data?.length ?? 0) === 0 ? (
        <EmptyState title="No books published under this imprint yet" />
      ) : (
        <div className="overflow-x-auto">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Published</th>
              </tr>
            </thead>
            <tbody>
              {booksQuery.data!.map((book) => (
                <tr key={book.id}>
                  <td className="font-medium">
                    <Link to={`/books/${book.id}`} className="hover:text-[var(--accent-forest)]">
                      {book.title}
                    </Link>
                  </td>
                  <td>{book.author.name}</td>
                  <td className="font-mono-code text-xs">{book.isbn}</td>
                  <td className="font-mono-code text-xs">{book.publishedYear}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
