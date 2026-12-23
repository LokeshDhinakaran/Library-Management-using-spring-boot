import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Filter, Search, X } from 'lucide-react';
import { booksApi } from '../../api/books';
import { authorsApi } from '../../api/authors';
import { publishersApi } from '../../api/publishers';
import { genresApi } from '../../api/genres';
import { borrowingsApi } from '../../api/borrowings';
import { StatusDot } from '../../components/ui/StatusDot';
import { TagChip } from '../../components/ui/TagChip';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { EmptyState, LoadingState } from '../../components/ui/StateBlocks';

type ActiveFilter =
  | { kind: 'none' }
  | { kind: 'search'; keyword: string }
  | { kind: 'author'; id: number }
  | { kind: 'publisher'; id: number }
  | { kind: 'genre'; id: number };

const GENRE_INITIAL_LIMIT = 12;

export function CatalogPage() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [genreSearch, setGenreSearch] = useState('');
  const [showAllGenres, setShowAllGenres] = useState(false);
  const [filter, setFilter] = useState<ActiveFilter>({ kind: 'none' });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const authorsQuery = useQuery({ queryKey: ['authors', 'all'], queryFn: authorsApi.getAll });
  const publishersQuery = useQuery({
    queryKey: ['publishers', 'all'],
    queryFn: publishersApi.getAll,
  });
  const genresQuery = useQuery({ queryKey: ['genres', 'all'], queryFn: genresApi.getAll });
  const borrowingsQuery = useQuery({
    queryKey: ['borrowings', 'all'],
    queryFn: borrowingsApi.getAll,
  });

  const paginatedBooksQuery = useQuery({
    queryKey: ['books', 'page', page, size],
    queryFn: () => booksApi.getPage(page, size),
    enabled: filter.kind === 'none',
  });

  const filteredBooksQuery = useQuery({
    queryKey: ['books', 'filtered', filter],
    queryFn: async () => {
      if (filter.kind === 'search') return booksApi.search(filter.keyword);
      if (filter.kind === 'author') return booksApi.getByAuthor(filter.id);
      if (filter.kind === 'publisher') return booksApi.getByPublisher(filter.id);
      if (filter.kind === 'genre') return booksApi.getByGenre(filter.id);
      return [];
    },
    enabled: filter.kind !== 'none',
  });

  const activeBookIds = useMemo(() => {
    const ids = new Set<number>();
    for (const b of borrowingsQuery.data ?? []) {
      if (b.returnedAt === null) {
        ids.add(b.book.id);
      }
    }
    return ids;
  }, [borrowingsQuery.data]);

  const books =
    filter.kind === 'none'
      ? (paginatedBooksQuery.data?.content ?? [])
      : (filteredBooksQuery.data ?? []);

  const isLoading =
    filter.kind === 'none' ? paginatedBooksQuery.isLoading : filteredBooksQuery.isLoading;
  const activeError =
    filter.kind === 'none' ? paginatedBooksQuery.error : filteredBooksQuery.error;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setFilter({ kind: 'search', keyword: searchInput.trim() });
  };

  const filteredGenres = useMemo(() => {
    const all = genresQuery.data ?? [];
    const q = genreSearch.trim().toLowerCase();
    if (!q) return all;
    return all.filter((g) => g.name.toLowerCase().includes(q));
  }, [genresQuery.data, genreSearch]);

  const visibleGenres = useMemo(() => {
    if (showAllGenres || genreSearch.trim().length > 0) {
      return filteredGenres;
    }
    const base = filteredGenres.slice(0, GENRE_INITIAL_LIMIT);
    if (filter.kind === 'genre' && !base.some((g) => g.id === filter.id)) {
      const selected = filteredGenres.find((g) => g.id === filter.id);
      if (selected) return [selected, ...base.slice(0, GENRE_INITIAL_LIMIT - 1)];
    }
    return base;
  }, [filteredGenres, showAllGenres, genreSearch, filter]);

  const resetFilters = () => {
    setSearchInput('');
    setGenreSearch('');
    setPage(0);
    setFilter({ kind: 'none' });
  };

  const activeFilterLabel = useMemo(() => {
    if (filter.kind === 'search') return `Title search: "${filter.keyword || '(empty)'}"`;
    if (filter.kind === 'author') {
      const a = authorsQuery.data?.find((x) => x.id === filter.id);
      return `Author: ${a?.name ?? `#${filter.id}`}`;
    }
    if (filter.kind === 'publisher') {
      const p = publishersQuery.data?.find((x) => x.id === filter.id);
      return `Publisher: ${p?.name ?? `#${filter.id}`}`;
    }
    if (filter.kind === 'genre') {
      const g = genresQuery.data?.find((x) => x.id === filter.id);
      return `Genre: ${g?.name ?? `#${filter.id}`}`;
    }
    return null;
  }, [filter, authorsQuery.data, publishersQuery.data, genresQuery.data]);

  return (
    <div>
      {/* Slim Editorial Masthead on / */}
      {isHome ? (
        <section className="pb-6 mb-8 border-b border-[var(--border-hairline)] flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] mb-1.5">
              Aldine Library · Public Reading Room
            </p>
            <h1 className="text-4xl font-medium text-[var(--ink-primary)] leading-tight">
              The Library Catalogue
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
              Browse holdings by title, author, publisher, or genre, inspect edition records, and
              verify live reading-room availability.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link to="/my-borrowings" className="btn-outline text-xs">
              Check My Borrowings
            </Link>
            <Link to="/admin/books/new" className="btn-forest text-xs">
              Catalog New Book
            </Link>
          </div>
        </section>
      ) : (
        <header className="pb-5 mb-6 border-b border-[var(--border-hairline)] flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)] mb-1">
              Holdings Index
            </p>
            <h1 className="text-3xl font-medium text-[var(--ink-primary)]">Books Catalogue</h1>
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden btn-outline text-xs"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
          </button>
        </header>
      )}

      {isHome && (
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="btn-outline text-xs"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filter Catalogue'}</span>
          </button>
        </div>
      )}

      {/* 2-Column CSS Grid: 260px Filter Rail + 1fr Catalogue */}
      <div className="public-catalog-grid">
        <aside
          className={`space-y-6 pb-6 lg:pb-0 lg:pr-6 lg:border-r border-[var(--border-hairline)] ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <form onSubmit={handleSearchSubmit} className="space-y-2">
            <label
              htmlFor="catalog-search"
              className="block font-mono-code text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
            >
              Title Search
            </label>
            <div className="flex gap-1.5">
              <input
                id="catalog-search"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title…"
                className="editorial-input"
              />
              <button type="submit" className="btn-forest !px-3" aria-label="Search books">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
            <label
              htmlFor="filter-author"
              className="block font-mono-code text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
            >
              By Author
            </label>
            <select
              id="filter-author"
              className="editorial-input"
              value={filter.kind === 'author' ? filter.id : ''}
              onChange={(e) => {
                const v = e.target.value;
                setFilter(v ? { kind: 'author', id: Number(v) } : { kind: 'none' });
              }}
            >
              <option value="">All authors</option>
              {(authorsQuery.data ?? []).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
            <label
              htmlFor="filter-publisher"
              className="block font-mono-code text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
            >
              By Publisher
            </label>
            <select
              id="filter-publisher"
              className="editorial-input"
              value={filter.kind === 'publisher' ? filter.id : ''}
              onChange={(e) => {
                const v = e.target.value;
                setFilter(v ? { kind: 'publisher', id: Number(v) } : { kind: 'none' });
              }}
            >
              <option value="">All publishers</option>
              {(publishersQuery.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                By Genre
              </p>
              {(genresQuery.data?.length ?? 0) > 0 && (
                <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                  {genresQuery.data!.length}
                </span>
              )}
            </div>

            {(genresQuery.data?.length ?? 0) > GENRE_INITIAL_LIMIT && (
              <input
                type="text"
                value={genreSearch}
                onChange={(e) => setGenreSearch(e.target.value)}
                placeholder="Filter genres…"
                className="editorial-input !py-1.5 !text-xs"
                aria-label="Filter genres"
              />
            )}

            <div
              className={`flex flex-wrap gap-1.5 ${
                showAllGenres || genreSearch.trim() ? 'max-h-56 overflow-y-auto pr-1' : ''
              }`}
            >
              {visibleGenres.map((g) => (
                <TagChip
                  key={g.id}
                  active={filter.kind === 'genre' && filter.id === g.id}
                  onClick={() =>
                    setFilter(
                      filter.kind === 'genre' && filter.id === g.id
                        ? { kind: 'none' }
                        : { kind: 'genre', id: g.id }
                    )
                  }
                >
                  {g.name}
                </TagChip>
              ))}
              {genresQuery.data?.length === 0 && (
                <span className="text-xs text-[var(--ink-muted)]">No genres defined</span>
              )}
              {(genresQuery.data?.length ?? 0) > 0 && visibleGenres.length === 0 && (
                <span className="text-xs text-[var(--ink-muted)]">No genres match "{genreSearch}"</span>
              )}
            </div>

            {!genreSearch.trim() && filteredGenres.length > GENRE_INITIAL_LIMIT && (
              <button
                type="button"
                onClick={() => setShowAllGenres((v) => !v)}
                className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline cursor-pointer"
              >
                {showAllGenres
                  ? 'Show fewer'
                  : `Show all (${filteredGenres.length})`}
              </button>
            )}
          </div>

          {filter.kind !== 'none' && (
            <div className="pt-4 border-t border-[var(--border-hairline)]">
              <button type="button" onClick={resetFilters} className="btn-outline w-full text-xs">
                <X className="w-3.5 h-3.5" />
                <span>Clear Active Filter</span>
              </button>
            </div>
          )}
        </aside>

        {/* Main 1fr Catalogue Area */}
        <section className="min-w-0">
          {activeFilterLabel && (
            <div className="mb-4 pb-3 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono-code text-[var(--ink-secondary)]">
                Filtered · {activeFilterLabel} ({books.length} results)
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[var(--accent-forest)] hover:underline cursor-pointer"
              >
                Show full paginated index
              </button>
            </div>
          )}

          {activeError && <ErrorBanner error={activeError} title="Failed to load catalogue" />}

          {isLoading ? (
            <LoadingState message="Loading book catalogue…" />
          ) : books.length === 0 ? (
            <EmptyState
              title="No matching books"
              description={
                filter.kind === 'none'
                  ? 'The catalogue does not contain any books yet.'
                  : 'Try clearing or adjusting your active search or filter.'
              }
              action={
                filter.kind !== 'none' ? (
                  <button type="button" onClick={resetFilters} className="btn-outline text-xs">
                    Reset filters
                  </button>
                ) : (
                  <Link to="/admin/books/new" className="btn-forest text-xs">
                    Add First Book
                  </Link>
                )
              }
            />
          ) : (
            <>
              {/* 2-Column Ruled CSS Grid (1px #DED8CB dividers, zero cards) */}
              <div className="public-book-entries-grid bg-[var(--bg-surface)]">
                {books.map((book) => {
                  const isBorrowed = activeBookIds.has(book.id);
                  return (
                    <article
                      key={book.id}
                      className="public-book-entry-cell flex flex-col justify-between gap-4 hover:bg-[var(--bg-canvas)] transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <StatusDot
                            tone={isBorrowed ? 'borrowed' : 'available'}
                            label={isBorrowed ? 'Checked Out' : 'Available'}
                          />
                          <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                            #{book.id}
                          </span>
                        </div>

                        <h2 className="text-xl font-medium leading-snug text-[var(--ink-primary)]">
                          <Link
                            to={`/books/${book.id}`}
                            className="hover:text-[var(--accent-forest)] transition-colors"
                          >
                            {book.title}
                          </Link>
                        </h2>

                        <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                          by{' '}
                          <Link
                            to={`/authors/${book.author.id}`}
                            className="underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--accent-forest)]"
                          >
                            {book.author.name}
                          </Link>
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[var(--border-hairline)]">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                          <Link
                            to={`/publishers/${book.publisher.id}`}
                            className="hover:text-[var(--ink-primary)]"
                          >
                            {book.publisher.name}
                          </Link>
                          <span className="font-mono-code">
                            {book.publishedYear} · ISBN {book.isbn}
                          </span>
                        </div>

                        {book.genres && book.genres.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {book.genres.map((g) => (
                              <Link key={g.id} to={`/genres/${g.id}`}>
                                <TagChip>{g.name}</TagChip>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {filter.kind === 'none' && paginatedBooksQuery.data && (
                <PaginationBar
                  page={paginatedBooksQuery.data.number}
                  totalPages={paginatedBooksQuery.data.totalPages}
                  totalElements={paginatedBooksQuery.data.totalElements}
                  size={size}
                  onPageChange={setPage}
                  onSizeChange={(nextSize) => {
                    setSize(nextSize);
                    setPage(0);
                  }}
                />
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
