import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { genresApi } from '../../api/genres';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function GenresBrowsePage() {
  const [filterText, setFilterText] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);

  const query = useQuery({ queryKey: ['genres', 'all'], queryFn: genresApi.getAll });

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const list = query.data ?? [];
    if (!q) return list;
    return list.filter((g) => g.name.toLowerCase().includes(q));
  }, [query.data, filterText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / size));
  const paged = filtered.slice(page * size, page * size + size);

  return (
    <div>
      <EditorialPageHeader
        eyebrow="Subjects"
        title="Genres"
        subtitle="Browse the library collection by subject classification."
      />

      <div className="pb-5 mb-5 border-b border-[var(--border-hairline)]">
        <input
          type="text"
          value={filterText}
          onChange={(e) => {
            setFilterText(e.target.value);
            setPage(0);
          }}
          placeholder="Filter genres…"
          className="editorial-input sm:max-w-xs"
        />
      </div>

      {query.error && <ErrorBanner error={query.error} title="Failed to load genres" />}
      {query.isLoading ? (
        <LoadingState />
      ) : paged.length === 0 ? (
        <EmptyState title="No genres found" />
      ) : (
        <>
          <div className="public-book-entries-grid bg-[var(--bg-surface)]">
            {paged.map((genre) => (
              <Link
                key={genre.id}
                to={`/genres/${genre.id}`}
                className="public-book-entry-cell flex items-center justify-between hover:bg-[var(--bg-canvas)] transition-colors"
              >
                <div>
                  <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">#{genre.id}</p>
                  <h2 className="text-xl font-medium text-[var(--ink-primary)] mt-1">{genre.name}</h2>
                </div>
                <span className="font-mono-code text-xs text-[var(--accent-forest)]">
                  Browse →
                </span>
              </Link>
            ))}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            totalElements={filtered.length}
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

export function GenreDetailPublicPage() {
  const { id } = useParams();

  const genreQuery = useQuery({
    queryKey: ['genres', 'detail', id],
    queryFn: () => genresApi.getById(id!),
    enabled: Boolean(id),
    retry: false,
  });

  const booksQuery = useQuery({
    queryKey: ['genres', 'books', id],
    queryFn: () => genresApi.getBooks(id!),
    enabled: Boolean(id) && genreQuery.isSuccess,
  });

  useApiErrorRedirect(genreQuery.error);

  if (genreQuery.isLoading) return <LoadingState />;
  const genre = genreQuery.data;
  if (!genre) return null;

  return (
    <div>
      <div className="mb-5">
        <Link
          to="/genres"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Genres</span>
        </Link>
      </div>

      <EditorialPageHeader eyebrow={`Genre #${genre.id}`} title={genre.name} />

      {booksQuery.error && <ErrorBanner error={booksQuery.error} />}
      {booksQuery.isLoading ? (
        <LoadingState message="Loading books in genre…" />
      ) : (booksQuery.data?.length ?? 0) === 0 ? (
        <EmptyState title="No books tagged with this genre yet" />
      ) : (
        <div className="overflow-x-auto">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Publisher</th>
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
                  <td>{book.publisher.name}</td>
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
