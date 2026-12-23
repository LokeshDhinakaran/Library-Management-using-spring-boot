import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react';
import { publishersApi } from '../../api/publishers';
import { booksApi } from '../../api/books';
import { parseApiError } from '../../api/client';
import type { PublisherRequestDto, PublisherResponseDto } from '../../types/api';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { useToast } from '../../components/ui/ToastProvider';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function AdminPublishersListPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<PublisherResponseDto | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const query = useQuery({
    queryKey: ['publishers', 'page', page, size],
    queryFn: () => publishersApi.getPage(page, size),
  });

  const deleteMutation = useMutation({
    mutationFn: publishersApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      notify(`Deleted publisher "${deleteTarget?.name}"`);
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
        eyebrow="Imprints"
        title="Publishers"
        subtitle="Paginated publisher registry (`GET /publishers/page`)."
        actions={
          <Link to="/admin/publishers/new" className="btn-forest text-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>New Publisher</span>
          </Link>
        }
      />

      <ErrorBanner error={actionError} title="Delete failed" />
      {query.error && <ErrorBanner error={query.error} title="Failed to load publishers" />}

      {query.isLoading ? (
        <LoadingState />
      ) : (query.data?.content.length ?? 0) === 0 ? (
        <EmptyState
          title="No publishers found"
          action={
            <Link to="/admin/publishers/new" className="btn-forest text-xs">
              Create Publisher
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
                  <th>City</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {query.data!.content.map((p) => (
                  <tr key={p.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{p.id}</td>
                    <td className="font-medium">
                      <Link
                        to={`/admin/publishers/${p.id}`}
                        className="hover:text-[var(--accent-forest)] underline decoration-[var(--border-hairline)] underline-offset-4"
                      >
                        {p.name}
                      </Link>
                    </td>
                    <td>{p.city || '—'}</td>
                    <td className="text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/admin/publishers/${p.id}/edit`}
                        className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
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
        title={`Delete publisher "${deleteTarget?.name}"?`}
        description="Publishers linked to existing books cannot be deleted (409 Conflict)."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminPublisherFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [form, setForm] = useState<PublisherRequestDto>({ name: '', city: '' });
  const [submitError, setSubmitError] = useState<unknown>(null);

  const pubQuery = useQuery({
    queryKey: ['publishers', 'detail', id],
    queryFn: () => publishersApi.getById(id!),
    enabled: isEdit,
    retry: false,
  });

  useApiErrorRedirect(pubQuery.error, isEdit);

  useEffect(() => {
    if (pubQuery.data) {
      setForm({ name: pubQuery.data.name, city: pubQuery.data.city ?? '' });
    }
  }, [pubQuery.data]);

  const mutation = useMutation({
    mutationFn: (payload: PublisherRequestDto) =>
      isEdit ? publishersApi.update(id!, payload) : publishersApi.create(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      notify(isEdit ? `Updated "${saved.name}"` : `Created "${saved.name}"`);
      navigate(`/admin/publishers/${saved.id}`);
    },
    onError: (err) => setSubmitError(err),
  });

  const fieldErrors = submitError ? parseApiError(submitError).fieldErrors : {};
  if (isEdit && pubQuery.isLoading) return <LoadingState />;

  return (
    <div className="max-w-xl">
      <div className="mb-5">
        <Link
          to="/admin/publishers"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Publishers</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={isEdit ? `Edit Publisher #${id}` : 'Create Publisher'}
        title={isEdit ? `Edit "${pubQuery.data?.name ?? ''}"` : 'New Publisher'}
      />

      <ErrorBanner error={submitError} title="Unable to save publisher" />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitError(null);
          mutation.mutate(form);
        }}
        className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px]"
      >
        <div>
          <label htmlFor="pub-name" className="block text-xs font-medium mb-1.5">
            Name *
          </label>
          <input
            id="pub-name"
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
          <label htmlFor="pub-city" className="block text-xs font-medium mb-1.5">
            City
          </label>
          <input
            id="pub-city"
            type="text"
            value={form.city ?? ''}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            aria-invalid={Boolean(fieldErrors.city)}
            className="editorial-input"
          />
          {fieldErrors.city && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.city}</p>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex gap-3">
          <button type="submit" disabled={mutation.isPending} className="btn-forest">
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Publisher'}
          </button>
          <Link to="/admin/publishers" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export function AdminPublisherDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(null);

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

  const deleteMutation = useMutation({
    mutationFn: () => publishersApi.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publishers'] });
      notify('Publisher deleted');
      navigate('/admin/publishers');
    },
    onError: (err) => {
      setDeleteOpen(false);
      setDeleteError(err);
    },
  });

  if (pubQuery.isLoading) return <LoadingState />;
  const pub = pubQuery.data;
  if (!pub) return null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/publishers"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Publishers</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Publisher #${pub.id}`}
        title={pub.name}
        subtitle={pub.city ? `City: ${pub.city}` : 'City not specified'}
        actions={
          <>
            <Link to={`/publishers/${pub.id}`} className="btn-outline text-xs">
              Public Page
            </Link>
            <Link to={`/admin/publishers/${pub.id}/edit`} className="btn-forest text-xs">
              Edit Publisher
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

      <ErrorBanner error={deleteError} title="Cannot delete publisher" />

      <section>
        <h2 className="text-xl font-medium mb-3">Published Books ({booksQuery.data?.length ?? 0})</h2>
        {booksQuery.isLoading ? (
          <LoadingState />
        ) : (booksQuery.data?.length ?? 0) === 0 ? (
          <EmptyState title="No books under this publisher" />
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
        title={`Delete publisher "${pub.name}"?`}
        description="Publishers associated with books cannot be deleted."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
