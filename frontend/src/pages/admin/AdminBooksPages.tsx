import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Search, X } from 'lucide-react';
import { booksApi } from '../../api/books';
import { authorsApi } from '../../api/authors';
import { publishersApi } from '../../api/publishers';
import { genresApi } from '../../api/genres';
import { borrowingsApi } from '../../api/borrowings';
import { parseApiError } from '../../api/client';
import type { BookRequestDto, BookResponseDto } from '../../types/api';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { StatusDot } from '../../components/ui/StatusDot';
import { TagChip } from '../../components/ui/TagChip';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { useToast } from '../../components/ui/ToastProvider';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function AdminBooksListPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BookResponseDto | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const pageQuery = useQuery({
    queryKey: ['books', 'page', page, size],
    queryFn: () => booksApi.getPage(page, size),
    enabled: activeSearch === null,
  });

  const searchQuery = useQuery({
    queryKey: ['books', 'search', activeSearch],
    queryFn: () => booksApi.search(activeSearch!),
    enabled: activeSearch !== null,
  });

  const borrowingsQuery = useQuery({
    queryKey: ['borrowings', 'all'],
    queryFn: borrowingsApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: booksApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      notify(`Deleted book "${deleteTarget?.title}"`);
      setDeleteTarget(null);
      setActionError(null);
    },
    onError: (err) => {
      setActionError(err);
      setDeleteTarget(null);
    },
  });

  const activeBookIds = useMemo(() => {
    const ids = new Set<number>();
    for (const b of borrowingsQuery.data ?? []) {
      if (b.returnedAt === null) ids.add(b.book.id);
    }
    return ids;
  }, [borrowingsQuery.data]);

  const books = activeSearch === null ? (pageQuery.data?.content ?? []) : (searchQuery.data ?? []);
  const isLoading = activeSearch === null ? pageQuery.isLoading : searchQuery.isLoading;
  const listError = activeSearch === null ? pageQuery.error : searchQuery.error;

  return (
    <div>
      <EditorialPageHeader
        eyebrow="Catalogue Administration"
        title="Books"
        subtitle="Create, edit, tag genres, and inspect circulation status across all holdings."
        actions={
          <Link to="/admin/books/new" className="btn-forest text-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>New Book</span>
          </Link>
        }
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setActiveSearch(searchInput.trim());
        }}
        className="flex flex-wrap items-center gap-2 pb-5 mb-5 border-b border-[var(--border-hairline)]"
      >
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search title via /books/search…"
          className="editorial-input sm:max-w-xs"
        />
        <button type="submit" className="btn-outline text-xs">
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
        </button>
        {activeSearch !== null && (
          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              setActiveSearch(null);
            }}
            className="btn-outline text-xs"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </form>

      <ErrorBanner error={actionError} title="Delete failed" />
      {listError && <ErrorBanner error={listError} title="Failed to load books" />}

      {isLoading ? (
        <LoadingState />
      ) : books.length === 0 ? (
        <EmptyState
          title="No books found"
          action={
            <Link to="/admin/books/new" className="btn-forest text-xs">
              Add Book
            </Link>
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Publisher</th>
                  <th>ISBN</th>
                  <th>Genres</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => {
                  const isBorrowed = activeBookIds.has(book.id);
                  return (
                    <tr key={book.id}>
                      <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{book.id}</td>
                      <td>
                        <StatusDot
                          tone={isBorrowed ? 'borrowed' : 'available'}
                          label={isBorrowed ? 'Checked Out' : 'Available'}
                        />
                      </td>
                      <td className="font-medium">
                        <Link
                          to={`/admin/books/${book.id}`}
                          className="hover:text-[var(--accent-forest)] underline decoration-[var(--border-hairline)] underline-offset-4"
                        >
                          {book.title}
                        </Link>
                      </td>
                      <td>{book.author.name}</td>
                      <td>{book.publisher.name}</td>
                      <td className="font-mono-code text-xs">{book.isbn}</td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {book.genres.map((g) => (
                            <TagChip key={g.id}>{g.name}</TagChip>
                          ))}
                        </div>
                      </td>
                      <td className="text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/admin/books/${book.id}/edit`}
                          className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(book)}
                          className="text-xs font-mono-code text-[var(--status-error)] hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {activeSearch === null && pageQuery.data && (
            <PaginationBar
              page={pageQuery.data.number}
              totalPages={pageQuery.data.totalPages}
              totalElements={pageQuery.data.totalElements}
              size={size}
              onPageChange={setPage}
              onSizeChange={(next) => {
                setSize(next);
                setPage(0);
              }}
            />
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This permanently removes the book record. Books with any borrowing history cannot be deleted (409 Conflict)."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminBookFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [form, setForm] = useState<BookRequestDto>({
    title: '',
    isbn: '',
    publishedYear: '',
    author_id: 0,
    publisher_id: 0,
  });
  const [submitError, setSubmitError] = useState<unknown>(null);

  const bookQuery = useQuery({
    queryKey: ['books', 'detail', id],
    queryFn: () => booksApi.getById(id!),
    enabled: isEdit,
    retry: false,
  });

  const authorsQuery = useQuery({ queryKey: ['authors', 'all'], queryFn: authorsApi.getAll });
  const publishersQuery = useQuery({
    queryKey: ['publishers', 'all'],
    queryFn: publishersApi.getAll,
  });

  useApiErrorRedirect(bookQuery.error, isEdit);

  useEffect(() => {
    if (bookQuery.data) {
      setForm({
        title: bookQuery.data.title,
        isbn: bookQuery.data.isbn,
        publishedYear: bookQuery.data.publishedYear,
        author_id: bookQuery.data.author.id,
        publisher_id: bookQuery.data.publisher.id,
      });
    }
  }, [bookQuery.data]);

  const mutation = useMutation({
    mutationFn: (payload: BookRequestDto) =>
      isEdit ? booksApi.update(id!, payload) : booksApi.create(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      notify(isEdit ? `Updated "${saved.title}"` : `Created "${saved.title}"`);
      navigate(`/admin/books/${saved.id}`);
    },
    onError: (err) => setSubmitError(err),
  });

  const fieldErrors = submitError ? parseApiError(submitError).fieldErrors : {};

  if (isEdit && bookQuery.isLoading) return <LoadingState />;

  return (
    <div className="max-w-2xl">
      <div className="mb-5">
        <Link
          to="/admin/books"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Books</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={isEdit ? `Edit Book #${id}` : 'Create Book'}
        title={isEdit ? `Edit "${bookQuery.data?.title ?? ''}"` : 'New Book Record'}
        subtitle="Uses exact BookRequestDto keys (title, isbn, publishedYear, author_id, publisher_id)."
      />

      <ErrorBanner error={submitError} title="Unable to save book" />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitError(null);
          mutation.mutate(form);
        }}
        className="space-y-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px]"
      >
        <div>
          <label htmlFor="book-title" className="block text-xs font-medium mb-1.5">
            Title *
          </label>
          <input
            id="book-title"
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            aria-invalid={Boolean(fieldErrors.title)}
            className="editorial-input"
            placeholder="2–200 characters"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.title}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="book-isbn" className="block text-xs font-medium mb-1.5">
              ISBN *
            </label>
            <input
              id="book-isbn"
              type="text"
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              aria-invalid={Boolean(fieldErrors.isbn)}
              className="editorial-input font-mono-code"
              placeholder="10–200 chars (e.g. 9780143127741)"
            />
            {fieldErrors.isbn && (
              <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.isbn}</p>
            )}
          </div>

          <div>
            <label htmlFor="book-published" className="block text-xs font-medium mb-1.5">
              Published Date *
            </label>
            <input
              id="book-published"
              type="date"
              value={form.publishedYear}
              onChange={(e) => setForm({ ...form, publishedYear: e.target.value })}
              aria-invalid={Boolean(fieldErrors.publishedYear)}
              className="editorial-input font-mono-code"
            />
            {fieldErrors.publishedYear && (
              <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.publishedYear}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="book-author" className="block text-xs font-medium mb-1.5">
              Author (author_id) *
            </label>
            <select
              id="book-author"
              value={form.author_id || ''}
              onChange={(e) => setForm({ ...form, author_id: Number(e.target.value) })}
              aria-invalid={Boolean(fieldErrors.author_id)}
              className="editorial-input"
            >
              <option value="">Select author…</option>
              {(authorsQuery.data ?? []).map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.id} · {a.name}
                </option>
              ))}
            </select>
            {fieldErrors.author_id && (
              <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.author_id}</p>
            )}
          </div>

          <div>
            <label htmlFor="book-publisher" className="block text-xs font-medium mb-1.5">
              Publisher (publisher_id) *
            </label>
            <select
              id="book-publisher"
              value={form.publisher_id || ''}
              onChange={(e) => setForm({ ...form, publisher_id: Number(e.target.value) })}
              aria-invalid={Boolean(fieldErrors.publisher_id)}
              className="editorial-input"
            >
              <option value="">Select publisher…</option>
              {(publishersQuery.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} · {p.name}
                </option>
              ))}
            </select>
            {fieldErrors.publisher_id && (
              <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.publisher_id}</p>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center gap-3">
          <button type="submit" disabled={mutation.isPending} className="btn-forest">
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Book'}
          </button>
          <Link to="/admin/books" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export function AdminBookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [selectedGenreId, setSelectedGenreId] = useState<string>('');
  const [genreError, setGenreError] = useState<unknown>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(null);

  const bookQuery = useQuery({
    queryKey: ['books', 'detail', id],
    queryFn: () => booksApi.getById(id!),
    enabled: Boolean(id),
    retry: false,
  });

  const genresQuery = useQuery({ queryKey: ['genres', 'all'], queryFn: genresApi.getAll });
  const membersQuery = useQuery({
    queryKey: ['books', 'members', id],
    queryFn: () => booksApi.getMembers(id!),
    enabled: Boolean(id) && bookQuery.isSuccess,
  });
  const borrowingsQuery = useQuery({
    queryKey: ['borrowings', 'all'],
    queryFn: borrowingsApi.getAll,
  });

  useApiErrorRedirect(bookQuery.error);

  const addGenreMutation = useMutation({
    mutationFn: (genreId: number) => booksApi.addGenre(id!, genreId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      setSelectedGenreId('');
      setGenreError(null);
      notify('Genre attached to book');
    },
    onError: (err) => setGenreError(err),
  });

  const removeGenreMutation = useMutation({
    mutationFn: (genreId: number) => booksApi.removeGenre(id!, genreId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      setGenreError(null);
      notify('Genre removed from book');
    },
    onError: (err) => setGenreError(err),
  });

  const deleteMutation = useMutation({
    mutationFn: () => booksApi.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      notify('Book deleted');
      navigate('/admin/books');
    },
    onError: (err) => {
      setDeleteOpen(false);
      setDeleteError(err);
    },
  });

  if (bookQuery.isLoading) return <LoadingState />;
  const book = bookQuery.data;
  if (!book) return null;

  const activeBorrowing = (borrowingsQuery.data ?? []).find(
    (b) => b.book.id === book.id && b.returnedAt === null
  );

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/admin/books"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Books</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Book Record #${book.id}`}
        title={book.title}
        subtitle={`ISBN ${book.isbn} · Published ${book.publishedYear}`}
        actions={
          <>
            <Link to={`/books/${book.id}`} className="btn-outline text-xs">
              Public Page
            </Link>
            <Link to={`/admin/books/${book.id}/edit`} className="btn-forest text-xs">
              Edit Book
            </Link>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="btn-danger-outline text-xs"
            >
              Delete
            </button>
          </>
        }
      />

      <ErrorBanner error={deleteError} title="Cannot delete book" />

      <div className="public-detail-grid">
        <div className="space-y-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div>
              <dt className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">Author</dt>
              <dd className="mt-1 text-sm">
                <Link
                  to={`/admin/authors/${book.author.id}`}
                  className="text-[var(--accent-forest)] hover:underline"
                >
                  {book.author.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">
                Publisher
              </dt>
              <dd className="mt-1 text-sm">
                <Link
                  to={`/admin/publishers/${book.publisher.id}`}
                  className="text-[var(--accent-forest)] hover:underline"
                >
                  {book.publisher.name}
                </Link>
              </dd>
            </div>
          </dl>

          {/* Inline Genre Association Section */}
          <section className="space-y-3">
            <h2 className="text-xl font-medium">Genre Associations</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Attach or detach genres via <code className="font-mono-code">POST/DELETE /books/{book.id}/genres/:genreId</code>.
            </p>

            <ErrorBanner error={genreError} title="Genre association error" />

            <div className="flex flex-wrap gap-2">
              {book.genres.map((g) => (
                <TagChip
                  key={g.id}
                  onRemove={() => removeGenreMutation.mutate(g.id)}
                >
                  {g.name}
                </TagChip>
              ))}
              {book.genres.length === 0 && (
                <span className="text-xs text-[var(--ink-muted)]">No genres assigned yet.</span>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!selectedGenreId) return;
                addGenreMutation.mutate(Number(selectedGenreId));
              }}
              className="flex flex-wrap items-center gap-2 pt-2"
            >
              <select
                value={selectedGenreId}
                onChange={(e) => setSelectedGenreId(e.target.value)}
                className="editorial-input sm:max-w-xs"
              >
                <option value="">Select genre to attach…</option>
                {(genresQuery.data ?? []).map((g) => (
                  <option key={g.id} value={g.id}>
                    #{g.id} · {g.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!selectedGenreId || addGenreMutation.isPending}
                className="btn-forest text-xs"
              >
                Attach Genre
              </button>
            </form>
          </section>
        </div>

        <aside className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 rounded-[2px] space-y-4">
          <div className="pb-4 border-b border-[var(--border-hairline)]">
            <p className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">
              Circulation Status
            </p>
            <div className="mt-2">
              <StatusDot
                tone={activeBorrowing ? 'borrowed' : 'available'}
                label={activeBorrowing ? 'Checked Out' : 'Available'}
              />
            </div>
            {activeBorrowing && (
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                Held by{' '}
                <Link
                  to={`/admin/members/${activeBorrowing.member.id}`}
                  className="underline text-[var(--accent-forest)]"
                >
                  {activeBorrowing.member.fullName}
                </Link>{' '}
                (<Link to={`/admin/borrowings/${activeBorrowing.id}`} className="underline">Loan #{activeBorrowing.id}</Link>).
              </p>
            )}
          </div>

          <div>
            <p className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)] mb-2">
              Borrower History ({membersQuery.data?.length ?? 0})
            </p>
            {(membersQuery.data?.length ?? 0) === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">No borrower history.</p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
                {membersQuery.data!.map((m, idx) => (
                  <li key={`${m.id}-${idx}`} className="py-2 text-xs">
                    <Link to={`/admin/members/${m.id}`} className="font-medium hover:underline">
                      {m.fullName}
                    </Link>
                    <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">{m.email}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={deleteOpen}
        title={`Delete "${book.title}"?`}
        description="This permanently deletes the book if it has no borrowing history."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
