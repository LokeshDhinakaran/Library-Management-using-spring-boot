import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react';
import { authorsApi } from '../../api/authors';
import { parseApiError } from '../../api/client';
import type { AuthorRequestDto, AuthorResponseDto } from '../../types/api';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { useToast } from '../../components/ui/ToastProvider';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function AdminAuthorsListPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<AuthorResponseDto | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const query = useQuery({
    queryKey: ['authors', 'page', page, size],
    queryFn: () => authorsApi.getPage(page, size),
  });

  const deleteMutation = useMutation({
    mutationFn: authorsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      notify(`Deleted author "${deleteTarget?.name}"`);
      setDeleteTarget(null);
      setActionError(null);
    },
    onError: (err) => {
      setActionError(err);
      setDeleteTarget(null);
    },
  });

  return (
    <div>
      <EditorialPageHeader
        eyebrow="Registry"
        title="Authors"
        subtitle="Paginated author directory (`GET /authors/page`)."
        actions={
          <Link to="/admin/authors/new" className="btn-forest text-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>New Author</span>
          </Link>
        }
      />

      <ErrorBanner error={actionError} title="Delete failed" />
      {query.error && <ErrorBanner error={query.error} title="Failed to load authors" />}

      {query.isLoading ? (
        <LoadingState />
      ) : (query.data?.content.length ?? 0) === 0 ? (
        <EmptyState
          title="No authors registered"
          action={
            <Link to="/admin/authors/new" className="btn-forest text-xs">
              Create Author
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
                  <th>Name</th>
                  <th>Email</th>
                  <th>Nationality</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {query.data!.content.map((a) => (
                  <tr key={a.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{a.id}</td>
                    <td className="font-medium">
                      <Link
                        to={`/admin/authors/${a.id}`}
                        className="hover:text-[var(--accent-forest)] underline decoration-[var(--border-hairline)] underline-offset-4"
                      >
                        {a.name}
                      </Link>
                    </td>
                    <td className="font-mono-code text-xs">{a.email}</td>
                    <td>{a.nationality || '—'}</td>
                    <td className="text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/admin/authors/${a.id}/edit`}
                        className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete author "${deleteTarget?.name}"?`}
        description="Authors with associated books cannot be deleted (409 Conflict)."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminAuthorFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [form, setForm] = useState<AuthorRequestDto>({
    name: '',
    email: '',
    nationality: '',
  });
  const [submitError, setSubmitError] = useState<unknown>(null);

  const authorQuery = useQuery({
    queryKey: ['authors', 'detail', id],
    queryFn: () => authorsApi.getById(id!),
    enabled: isEdit,
    retry: false,
  });

  useApiErrorRedirect(authorQuery.error, isEdit);

  useEffect(() => {
    if (authorQuery.data) {
      setForm({
        name: authorQuery.data.name,
        email: authorQuery.data.email,
        nationality: authorQuery.data.nationality ?? '',
      });
    }
  }, [authorQuery.data]);

  const mutation = useMutation({
    mutationFn: (payload: AuthorRequestDto) =>
      isEdit ? authorsApi.update(id!, payload) : authorsApi.create(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      notify(isEdit ? `Updated "${saved.name}"` : `Created "${saved.name}"`);
      navigate(`/admin/authors/${saved.id}`);
    },
    onError: (err) => setSubmitError(err),
  });

  const fieldErrors = submitError ? parseApiError(submitError).fieldErrors : {};

  if (isEdit && authorQuery.isLoading) return <LoadingState />;

  return (
    <div className="max-w-xl">
      <div className="mb-5">
        <Link
          to="/admin/authors"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Authors</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={isEdit ? `Edit Author #${id}` : 'POST /authors/create'}
        title={isEdit ? `Edit "${authorQuery.data?.name ?? ''}"` : 'New Author'}
      />

      <ErrorBanner error={submitError} title="Unable to save author" />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitError(null);
          mutation.mutate(form);
        }}
        className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px]"
      >
        <div>
          <label htmlFor="author-name" className="block text-xs font-medium mb-1.5">
            Name *
          </label>
          <input
            id="author-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            aria-invalid={Boolean(fieldErrors.name)}
            className="editorial-input"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="author-email" className="block text-xs font-medium mb-1.5">
            Email *
          </label>
          <input
            id="author-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            aria-invalid={Boolean(fieldErrors.email)}
            className="editorial-input font-mono-code"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="author-nationality" className="block text-xs font-medium mb-1.5">
            Nationality
          </label>
          <input
            id="author-nationality"
            type="text"
            value={form.nationality ?? ''}
            onChange={(e) => setForm({ ...form, nationality: e.target.value })}
            aria-invalid={Boolean(fieldErrors.nationality)}
            className="editorial-input"
          />
          {fieldErrors.nationality && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.nationality}</p>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex gap-3">
          <button type="submit" disabled={mutation.isPending} className="btn-forest">
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Author'}
          </button>
          <Link to="/admin/authors" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export function AdminAuthorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(null);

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

  const deleteMutation = useMutation({
    mutationFn: () => authorsApi.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      notify('Author deleted');
      navigate('/admin/authors');
    },
    onError: (err) => {
      setDeleteOpen(false);
      setDeleteError(err);
    },
  });

  if (authorQuery.isLoading) return <LoadingState />;
  const author = authorQuery.data;
  if (!author) return null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/authors"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Authors</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Author #${author.id}`}
        title={author.name}
        subtitle={`${author.email}${author.nationality ? ` · ${author.nationality}` : ''}`}
        actions={
          <>
            <Link to={`/authors/${author.id}`} className="btn-outline text-xs">
              Public Page
            </Link>
            <Link to={`/admin/authors/${author.id}/edit`} className="btn-forest text-xs">
              Edit Author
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

      <ErrorBanner error={deleteError} title="Cannot delete author" />

      <section>
        <h2 className="text-xl font-medium mb-3">Associated Books ({booksQuery.data?.length ?? 0})</h2>
        {booksQuery.isLoading ? (
          <LoadingState />
        ) : (booksQuery.data?.length ?? 0) === 0 ? (
          <EmptyState title="No books associated with this author" />
        ) : (
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>ISBN</th>
                  <th>Publisher</th>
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
                    <td className="font-mono-code text-xs">{b.isbn}</td>
                    <td>{b.publisher.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmModal
        open={deleteOpen}
        title={`Delete author "${author.name}"?`}
        description="Authors with associated books cannot be deleted."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
