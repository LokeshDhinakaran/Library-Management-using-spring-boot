import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react';
import { genresApi } from '../../api/genres';
import { parseApiError } from '../../api/client';
import type { GenreRequestDto, GenreResponseDto } from '../../types/api';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { useToast } from '../../components/ui/ToastProvider';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function AdminGenresListPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [filterText, setFilterText] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<GenreResponseDto | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const query = useQuery({ queryKey: ['genres', 'all'], queryFn: genresApi.getAll });

  const deleteMutation = useMutation({
    mutationFn: genresApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['genres'] });
      notify(`Deleted genre "${deleteTarget?.name}"`);
      setDeleteTarget(null);
      setActionError(null);
    },
    onError: (err) => {
      setActionError(err);
      setDeleteTarget(null);
    },
  });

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
        eyebrow="Taxonomy"
        title="Genres"
        subtitle="Client-side filter & pagination over `GET /genres`."
        actions={
          <Link to="/admin/genres/new" className="btn-forest text-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>New Genre</span>
          </Link>
        }
      />

      <div className="pb-5 mb-5 border-b border-[var(--border-hairline)]">
        <input
          type="text"
          value={filterText}
          onChange={(e) => {
            setFilterText(e.target.value);
            setPage(0);
          }}
          placeholder="Filter genre name…"
          className="editorial-input sm:max-w-xs"
        />
      </div>

      <ErrorBanner error={actionError} title="Delete failed" />
      {query.error && <ErrorBanner error={query.error} title="Failed to load genres" />}

      {query.isLoading ? (
        <LoadingState />
      ) : paged.length === 0 ? (
        <EmptyState title="No genres found" />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((g) => (
                  <tr key={g.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{g.id}</td>
                    <td className="font-medium">
                      <Link
                        to={`/admin/genres/${g.id}`}
                        className="hover:text-[var(--accent-forest)] underline decoration-[var(--border-hairline)] underline-offset-4"
                      >
                        {g.name}
                      </Link>
                    </td>
                    <td className="text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/admin/genres/${g.id}/edit`}
                        className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(g)}
                        className="text-xs font-mono-code text-[var(--status-error)] hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete genre "${deleteTarget?.name}"?`}
        description="Genres currently assigned to books cannot be deleted (409 Conflict)."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminGenreFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [form, setForm] = useState<GenreRequestDto>({ name: '' });
  const [submitError, setSubmitError] = useState<unknown>(null);

  const genreQuery = useQuery({
    queryKey: ['genres', 'detail', id],
    queryFn: () => genresApi.getById(id!),
    enabled: isEdit,
    retry: false,
  });

  useApiErrorRedirect(genreQuery.error, isEdit);

  useEffect(() => {
    if (genreQuery.data) {
      setForm({ name: genreQuery.data.name });
    }
  }, [genreQuery.data]);

  const mutation = useMutation({
    mutationFn: (payload: GenreRequestDto) =>
      isEdit ? genresApi.update(id!, payload) : genresApi.create(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['genres'] });
      notify(isEdit ? `Updated "${saved.name}"` : `Created "${saved.name}"`);
      navigate(`/admin/genres/${saved.id}`);
    },
    onError: (err) => setSubmitError(err),
  });

  const fieldErrors = submitError ? parseApiError(submitError).fieldErrors : {};
  if (isEdit && genreQuery.isLoading) return <LoadingState />;

  return (
    <div className="max-w-xl">
      <div className="mb-5">
        <Link
          to="/admin/genres"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Genres</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={isEdit ? `Edit Genre #${id}` : 'Create Genre'}
        title={isEdit ? `Edit "${genreQuery.data?.name ?? ''}"` : 'New Genre'}
      />

      <ErrorBanner error={submitError} title="Unable to save genre" />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitError(null);
          mutation.mutate(form);
        }}
        className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px]"
      >
        <div>
          <label htmlFor="genre-name" className="block text-xs font-medium mb-1.5">
            Genre Name *
          </label>
          <input
            id="genre-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ name: e.target.value })}
            aria-invalid={Boolean(fieldErrors.name)}
            className="editorial-input"
            placeholder="2–80 characters"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.name}</p>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex gap-3">
          <button type="submit" disabled={mutation.isPending} className="btn-forest">
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Genre'}
          </button>
          <Link to="/admin/genres" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export function AdminGenreDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(null);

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

  const deleteMutation = useMutation({
    mutationFn: () => genresApi.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['genres'] });
      notify('Genre deleted');
      navigate('/admin/genres');
    },
    onError: (err) => {
      setDeleteOpen(false);
      setDeleteError(err);
    },
  });

  if (genreQuery.isLoading) return <LoadingState />;
  const genre = genreQuery.data;
  if (!genre) return null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/genres"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Genres</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Genre #${genre.id}`}
        title={genre.name}
        actions={
          <>
            <Link to={`/genres/${genre.id}`} className="btn-outline text-xs">
              Public Page
            </Link>
            <Link to={`/admin/genres/${genre.id}/edit`} className="btn-forest text-xs">
              Edit Genre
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

      <ErrorBanner error={deleteError} title="Cannot delete genre" />

      <section>
        <h2 className="text-xl font-medium mb-3">Books in Genre ({booksQuery.data?.length ?? 0})</h2>
        {booksQuery.isLoading ? (
          <LoadingState />
        ) : (booksQuery.data?.length ?? 0) === 0 ? (
          <EmptyState title="No books tagged with this genre" />
        ) : (
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>ISBN</th>
                </tr>
              </thead>
              <tbody>
                {booksQuery.data!.map((b) => (
                  <tr key={b.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{b.id}</td>
                    <td className="font-medium">
                      <Link to={`/admin/books/${b.id}`} className="hover:text-[var(--accent-forest)]">
                        {b.title}
                      </Link>
                    </td>
                    <td>{b.author.name}</td>
                    <td className="font-mono-code text-xs">{b.isbn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmModal
        open={deleteOpen}
        title={`Delete genre "${genre.name}"?`}
        description="Genres attached to books cannot be deleted."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
