import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react';
import { borrowingsApi } from '../../api/borrowings';
import { membersApi } from '../../api/members';
import { booksApi } from '../../api/books';
import { parseApiError } from '../../api/client';
import type { BorrowingResponseDto } from '../../types/api';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { StatusDot } from '../../components/ui/StatusDot';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { useToast } from '../../components/ui/ToastProvider';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function AdminBorrowingsListPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'returned'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<BorrowingResponseDto | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const query = useQuery({ queryKey: ['borrowings', 'all'], queryFn: borrowingsApi.getAll });

  const returnMutation = useMutation({
    mutationFn: borrowingsApi.returnBook,
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      setActionError(null);
      notify(`Marked "${updated.book.title}" as returned`);
    },
    onError: (err) => setActionError(err),
  });

  const deleteMutation = useMutation({
    mutationFn: borrowingsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      notify(`Deleted borrowing #${deleteTarget?.id}`);
      setDeleteTarget(null);
      setActionError(null);
    },
    onError: (err) => {
      setDeleteTarget(null);
      setActionError(err);
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (query.data ?? []).filter((b) => {
      if (statusFilter === 'active' && b.returnedAt !== null) return false;
      if (statusFilter === 'returned' && b.returnedAt === null) return false;
      if (!q) return true;
      return (
        b.book.title.toLowerCase().includes(q) ||
        b.member.fullName.toLowerCase().includes(q) ||
        b.member.email.toLowerCase().includes(q)
      );
    });
  }, [query.data, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / size));
  const paged = filtered.slice(page * size, page * size + size);

  return (
    <div>
      <EditorialPageHeader
        eyebrow="Circulation Ledger"
        title="Borrowings"
        subtitle="Issue books, process returns (`PUT /borrowings/:id/return`), and manage returned history."
        actions={
          <Link to="/admin/borrowings/new" className="btn-forest text-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>Issue Book</span>
          </Link>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-[var(--border-hairline)]">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          placeholder="Filter by book title or member…"
          className="editorial-input sm:max-w-xs"
        />

        <div className="flex items-center gap-1.5">
          {(['all', 'active', 'returned'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setStatusFilter(tab);
                setPage(0);
              }}
              className={
                statusFilter === tab ? 'btn-forest !py-1.5 !px-3 text-xs' : 'btn-outline !py-1.5 !px-3 text-xs'
              }
            >
              {tab === 'all' ? 'All' : tab === 'active' ? 'Active' : 'Returned'}
            </button>
          ))}
        </div>
      </div>

      <ErrorBanner error={actionError} title="Circulation action failed" />
      {query.error && <ErrorBanner error={query.error} title="Failed to load borrowings" />}

      {query.isLoading ? (
        <LoadingState />
      ) : paged.length === 0 ? (
        <EmptyState title="No borrowing records match" />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Book</th>
                  <th>Member</th>
                  <th>Borrowed</th>
                  <th>Returned</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((b) => {
                  const isActive = b.returnedAt === null;
                  return (
                    <tr key={b.id}>
                      <td className="font-mono-code text-xs text-[var(--ink-muted)]">
                        <Link to={`/admin/borrowings/${b.id}`} className="hover:underline">
                          #{b.id}
                        </Link>
                      </td>
                      <td>
                        <StatusDot
                          tone={isActive ? 'borrowed' : 'available'}
                          label={isActive ? 'Active' : 'Returned'}
                        />
                      </td>
                      <td className="font-medium">
                        <Link
                          to={`/admin/books/${b.book.id}`}
                          className="hover:text-[var(--accent-forest)]"
                        >
                          {b.book.title}
                        </Link>
                      </td>
                      <td>
                        <Link
                          to={`/admin/members/${b.member.id}`}
                          className="hover:text-[var(--accent-forest)]"
                        >
                          {b.member.fullName}
                        </Link>
                      </td>
                      <td className="font-mono-code text-xs">{b.borrowedAt}</td>
                      <td className="font-mono-code text-xs">{b.returnedAt ?? '—'}</td>
                      <td className="text-right whitespace-nowrap space-x-2">
                        {isActive && (
                          <button
                            type="button"
                            disabled={returnMutation.isPending}
                            onClick={() => returnMutation.mutate(b.id)}
                            className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline cursor-pointer"
                          >
                            Return
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(b)}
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
        title={`Delete borrowing #${deleteTarget?.id}?`}
        description="Active borrowings cannot be deleted until returned (409 Conflict)."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminBorrowingNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [memberid, setMemberid] = useState<number>(0);
  const [bookid, setBookid] = useState<number>(0);
  const [submitError, setSubmitError] = useState<unknown>(null);

  const membersQuery = useQuery({ queryKey: ['members', 'all'], queryFn: membersApi.getAll });
  const booksQuery = useQuery({ queryKey: ['books', 'all'], queryFn: booksApi.getAll });
  const borrowingsQuery = useQuery({
    queryKey: ['borrowings', 'all'],
    queryFn: borrowingsApi.getAll,
  });

  const activeBookIds = useMemo(() => {
    const ids = new Set<number>();
    for (const b of borrowingsQuery.data ?? []) {
      if (b.returnedAt === null) ids.add(b.book.id);
    }
    return ids;
  }, [borrowingsQuery.data]);

  const mutation = useMutation({
    mutationFn: borrowingsApi.create,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      notify(`Issued "${created.book.title}" to ${created.member.fullName}`);
      navigate(`/admin/borrowings/${created.id}`);
    },
    onError: (err) => setSubmitError(err),
  });

  const fieldErrors = submitError ? parseApiError(submitError).fieldErrors : {};

  return (
    <div className="max-w-xl">
      <div className="mb-5">
        <Link
          to="/admin/borrowings"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Borrowings</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow="POST /borrowings"
        title="Issue Book"
        subtitle="Uses exact BorrowingRequestDto keys (memberid, bookid). Backend auto-sets borrowedAt to today."
      />

      <ErrorBanner error={submitError} title="Unable to issue book" />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitError(null);
          mutation.mutate({ memberid, bookid });
        }}
        className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px]"
      >
        <div>
          <label htmlFor="borrow-member" className="block text-xs font-medium mb-1.5">
            Member (memberid) *
          </label>
          <select
            id="borrow-member"
            value={memberid || ''}
            onChange={(e) => setMemberid(Number(e.target.value))}
            aria-invalid={Boolean(fieldErrors.memberid)}
            className="editorial-input"
          >
            <option value="">Select member…</option>
            {(membersQuery.data ?? []).map((m) => (
              <option key={m.id} value={m.id}>
                #{m.id} · {m.fullName} ({m.email})
              </option>
            ))}
          </select>
          {fieldErrors.memberid && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.memberid}</p>
          )}
        </div>

        <div>
          <label htmlFor="borrow-book" className="block text-xs font-medium mb-1.5">
            Book (bookid) *
          </label>
          <select
            id="borrow-book"
            value={bookid || ''}
            onChange={(e) => setBookid(Number(e.target.value))}
            aria-invalid={Boolean(fieldErrors.bookid)}
            className="editorial-input"
          >
            <option value="">Select book…</option>
            {(booksQuery.data ?? []).map((b) => {
              const checkedOut = activeBookIds.has(b.id);
              return (
                <option key={b.id} value={b.id}>
                  #{b.id} · {b.title} {checkedOut ? '[Currently Checked Out — 409]' : '[Available]'}
                </option>
              );
            })}
          </select>
          {fieldErrors.bookid && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.bookid}</p>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex gap-3">
          <button
            type="submit"
            disabled={mutation.isPending || !memberid || !bookid}
            className="btn-forest"
          >
            {mutation.isPending ? 'Issuing…' : 'Confirm Issue'}
          </button>
          <Link to="/admin/borrowings" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export function AdminBorrowingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);

  const query = useQuery({
    queryKey: ['borrowings', 'detail', id],
    queryFn: () => borrowingsApi.getById(id!),
    enabled: Boolean(id),
    retry: false,
  });

  useApiErrorRedirect(query.error);

  const returnMutation = useMutation({
    mutationFn: () => borrowingsApi.returnBook(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      setActionError(null);
      notify('Book marked as returned');
    },
    onError: (err) => setActionError(err),
  });

  const deleteMutation = useMutation({
    mutationFn: () => borrowingsApi.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      notify('Borrowing deleted');
      navigate('/admin/borrowings');
    },
    onError: (err) => {
      setDeleteOpen(false);
      setActionError(err);
    },
  });

  if (query.isLoading) return <LoadingState />;
  const item = query.data;
  if (!item) return null;

  const isActive = item.returnedAt === null;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <Link
          to="/admin/borrowings"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Borrowings</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Borrowing #${item.id}`}
        title={item.book.title}
        subtitle={`Member: ${item.member.fullName} (${item.member.email})`}
        actions={
          <>
            {isActive && (
              <button
                type="button"
                disabled={returnMutation.isPending}
                onClick={() => returnMutation.mutate()}
                className="btn-forest text-xs"
              >
                Mark Returned
              </button>
            )}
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

      <ErrorBanner error={actionError} title="Action failed" />

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px]">
        <div>
          <dt className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">Status</dt>
          <dd className="mt-1">
            <StatusDot
              tone={isActive ? 'borrowed' : 'available'}
              label={isActive ? 'Active Loan' : 'Returned'}
            />
          </dd>
        </div>
        <div>
          <dt className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">ISBN</dt>
          <dd className="mt-1 font-mono-code text-sm">{item.book.isbn}</dd>
        </div>
        <div>
          <dt className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">
            Borrowed At
          </dt>
          <dd className="mt-1 font-mono-code text-sm">{item.borrowedAt}</dd>
        </div>
        <div>
          <dt className="font-mono-code text-[11px] uppercase text-[var(--ink-muted)]">
            Returned At
          </dt>
          <dd className="mt-1 font-mono-code text-sm">{item.returnedAt ?? 'Pending return'}</dd>
        </div>
      </dl>

      <ConfirmModal
        open={deleteOpen}
        title={`Delete borrowing #${item.id}?`}
        description="Active borrowings cannot be deleted until returned (409 Conflict)."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
