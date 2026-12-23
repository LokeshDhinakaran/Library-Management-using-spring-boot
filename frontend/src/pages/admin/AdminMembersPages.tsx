import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Search, X } from 'lucide-react';
import { membersApi } from '../../api/members';
import { parseApiError } from '../../api/client';
import type { MemberRequestDto, MemberResponseDto } from '../../types/api';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { StatusDot } from '../../components/ui/StatusDot';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { PaginationBar } from '../../components/ui/PaginationBar';
import { useToast } from '../../components/ui/ToastProvider';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function AdminMembersListPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [emailInput, setEmailInput] = useState('');
  const [lookupEmail, setLookupEmail] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MemberResponseDto | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const pageQuery = useQuery({
    queryKey: ['members', 'page', page, size],
    queryFn: () => membersApi.getPage(page, size),
    enabled: lookupEmail === null,
  });

  const lookupQuery = useQuery({
    queryKey: ['members', 'contact', lookupEmail],
    queryFn: () => membersApi.getByEmail(lookupEmail!),
    enabled: lookupEmail !== null,
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: membersApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      notify(`Deleted member "${deleteTarget?.fullName}"`);
      setDeleteTarget(null);
      setActionError(null);
    },
    onError: (err) => {
      setActionError(err);
      setDeleteTarget(null);
    },
  });

  const members =
    lookupEmail === null
      ? (pageQuery.data?.content ?? [])
      : lookupQuery.data
      ? [lookupQuery.data]
      : [];

  return (
    <div>
      <EditorialPageHeader
        eyebrow="Patron Registry"
        title="Members"
        subtitle="Paginated member list (`GET /members/page`) and direct email lookup (`GET /members/contact`)."
        actions={
          <Link to="/admin/members/new" className="btn-forest text-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>New Member</span>
          </Link>
        }
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = emailInput.trim();
          if (trimmed) setLookupEmail(trimmed);
        }}
        className="flex flex-wrap items-center gap-2 pb-5 mb-5 border-b border-[var(--border-hairline)]"
      >
        <input
          type="email"
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
          placeholder="Exact email lookup via /members/contact…"
          className="editorial-input sm:max-w-xs"
        />
        <button type="submit" className="btn-outline text-xs">
          <Search className="w-3.5 h-3.5" />
          <span>Find by Email</span>
        </button>
        {lookupEmail !== null && (
          <button
            type="button"
            onClick={() => {
              setEmailInput('');
              setLookupEmail(null);
            }}
            className="btn-outline text-xs"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </form>

      <ErrorBanner error={actionError} title="Delete failed" />
      {lookupEmail === null && pageQuery.error && (
        <ErrorBanner error={pageQuery.error} title="Failed to load members" />
      )}
      {lookupEmail !== null && lookupQuery.error && (
        <ErrorBanner error={lookupQuery.error} title="Email lookup failed" />
      )}

      {(lookupEmail === null ? pageQuery.isLoading : lookupQuery.isLoading) ? (
        <LoadingState />
      ) : members.length === 0 ? (
        <EmptyState title="No members found" />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined On</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{m.id}</td>
                    <td className="font-medium">
                      <Link
                        to={`/admin/members/${m.id}`}
                        className="hover:text-[var(--accent-forest)] underline decoration-[var(--border-hairline)] underline-offset-4"
                      >
                        {m.fullName}
                      </Link>
                    </td>
                    <td className="font-mono-code text-xs">{m.email}</td>
                    <td className="font-mono-code text-xs">{m.phone}</td>
                    <td className="font-mono-code text-xs">{m.joinedOn}</td>
                    <td className="text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/admin/members/${m.id}/edit`}
                        className="text-xs font-mono-code text-[var(--accent-forest)] hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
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

          {lookupEmail === null && pageQuery.data && (
            <PaginationBar
              page={pageQuery.data.number}
              totalPages={pageQuery.data.totalPages}
              totalElements={pageQuery.data.totalElements}
              size={size}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setSize(s);
                setPage(0);
              }}
            />
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete member "${deleteTarget?.fullName}"?`}
        description="Members with active borrowings cannot be deleted (409 Conflict)."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminMemberFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [form, setForm] = useState<MemberRequestDto>({
    fullName: '',
    email: '',
    phone: '',
    joinedOn: todayIso(),
  });
  const [submitError, setSubmitError] = useState<unknown>(null);

  const memberQuery = useQuery({
    queryKey: ['members', 'detail', id],
    queryFn: () => membersApi.getById(id!),
    enabled: isEdit,
    retry: false,
  });

  useApiErrorRedirect(memberQuery.error, isEdit);

  useEffect(() => {
    if (memberQuery.data) {
      setForm({
        fullName: memberQuery.data.fullName,
        email: memberQuery.data.email,
        phone: memberQuery.data.phone,
        joinedOn: memberQuery.data.joinedOn,
      });
    }
  }, [memberQuery.data]);

  const mutation = useMutation({
    mutationFn: (payload: MemberRequestDto) =>
      isEdit ? membersApi.update(id!, payload) : membersApi.create(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      notify(isEdit ? `Updated "${saved.fullName}"` : `Registered "${saved.fullName}"`);
      navigate(`/admin/members/${saved.id}`);
    },
    onError: (err) => setSubmitError(err),
  });

  const fieldErrors = submitError ? parseApiError(submitError).fieldErrors : {};
  if (isEdit && memberQuery.isLoading) return <LoadingState />;

  return (
    <div className="max-w-xl">
      <div className="mb-5">
        <Link
          to="/admin/members"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Members</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={isEdit ? `Edit Member #${id}` : 'Register Member'}
        title={isEdit ? `Edit "${memberQuery.data?.fullName ?? ''}"` : 'New Member'}
      />

      <ErrorBanner error={submitError} title="Unable to save member" />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitError(null);
          mutation.mutate(form);
        }}
        className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px]"
      >
        <div>
          <label htmlFor="member-name" className="block text-xs font-medium mb-1.5">
            Full Name *
          </label>
          <input
            id="member-name"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            aria-invalid={Boolean(fieldErrors.fullName)}
            className="editorial-input"
            placeholder="2–120 characters"
          />
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="member-email" className="block text-xs font-medium mb-1.5">
            Email *
          </label>
          <input
            id="member-email"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="member-phone" className="block text-xs font-medium mb-1.5">
              Phone *
            </label>
            <input
              id="member-phone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              aria-invalid={Boolean(fieldErrors.phone)}
              className="editorial-input font-mono-code"
              placeholder="7–15 chars"
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="member-joined" className="block text-xs font-medium mb-1.5">
              Joined On *
            </label>
            <input
              id="member-joined"
              type="date"
              value={form.joinedOn}
              onChange={(e) => setForm({ ...form, joinedOn: e.target.value })}
              aria-invalid={Boolean(fieldErrors.joinedOn)}
              className="editorial-input font-mono-code"
            />
            {fieldErrors.joinedOn && (
              <p className="mt-1 text-xs text-[var(--status-error)]">{fieldErrors.joinedOn}</p>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] flex gap-3">
          <button type="submit" disabled={mutation.isPending} className="btn-forest">
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Register Member'}
          </button>
          <Link to="/admin/members" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export function AdminMemberDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(null);

  const memberQuery = useQuery({
    queryKey: ['members', 'detail', id],
    queryFn: () => membersApi.getById(id!),
    enabled: Boolean(id),
    retry: false,
  });

  const activeBooksQuery = useQuery({
    queryKey: ['members', 'books', id],
    queryFn: () => membersApi.getActiveBooks(id!),
    enabled: Boolean(id) && memberQuery.isSuccess,
  });

  useApiErrorRedirect(memberQuery.error);

  const deleteMutation = useMutation({
    mutationFn: () => membersApi.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      notify('Member deleted');
      navigate('/admin/members');
    },
    onError: (err) => {
      setDeleteOpen(false);
      setDeleteError(err);
    },
  });

  if (memberQuery.isLoading) return <LoadingState />;
  const member = memberQuery.data;
  if (!member) return null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/members"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Members</span>
        </Link>
      </div>

      <EditorialPageHeader
        eyebrow={`Member #${member.id}`}
        title={member.fullName}
        subtitle={`${member.email} · ${member.phone} · Joined ${member.joinedOn}`}
        actions={
          <>
            <Link to={`/admin/members/${member.id}/edit`} className="btn-forest text-xs">
              Edit Member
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

      <ErrorBanner error={deleteError} title="Cannot delete member" />

      <section>
        <h2 className="text-xl font-medium mb-3">
          Active Borrowed Books ({activeBooksQuery.data?.length ?? 0})
        </h2>
        {activeBooksQuery.isLoading ? (
          <LoadingState />
        ) : (activeBooksQuery.data?.length ?? 0) === 0 ? (
          <EmptyState title="No active loans for this member" />
        ) : (
          <div className="overflow-x-auto">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>ISBN</th>
                </tr>
              </thead>
              <tbody>
                {activeBooksQuery.data!.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <StatusDot tone="borrowed" label="Checked Out" />
                    </td>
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
        title={`Delete member "${member.fullName}"?`}
        description="Members with active borrowings cannot be deleted."
        isSubmitting={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
