import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { booksApi } from '../../api/books';
import { authorsApi } from '../../api/authors';
import { publishersApi } from '../../api/publishers';
import { genresApi } from '../../api/genres';
import { membersApi } from '../../api/members';
import { borrowingsApi } from '../../api/borrowings';
import { parseApiError } from '../../api/client';
import { StatusDot } from '../../components/ui/StatusDot';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { useToast } from '../../components/ui/ToastProvider';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function AdminOverviewPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();

  const booksQuery = useQuery({ queryKey: ['books', 'page', 0, 1], queryFn: () => booksApi.getPage(0, 1) });
  const authorsQuery = useQuery({
    queryKey: ['authors', 'page', 0, 1],
    queryFn: () => authorsApi.getPage(0, 1),
  });
  const publishersQuery = useQuery({
    queryKey: ['publishers', 'page', 0, 1],
    queryFn: () => publishersApi.getPage(0, 1),
  });
  const genresQuery = useQuery({ queryKey: ['genres', 'all'], queryFn: genresApi.getAll });
  const membersQuery = useQuery({
    queryKey: ['members', 'page', 0, 1],
    queryFn: () => membersApi.getPage(0, 1),
  });
  const borrowingsQuery = useQuery({
    queryKey: ['borrowings', 'all'],
    queryFn: borrowingsApi.getAll,
  });

  const returnMutation = useMutation({
    mutationFn: borrowingsApi.returnBook,
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] });
      notify(`Returned "${updated.book.title}"`);
    },
    onError: (err) => {
      notify(parseApiError(err).message, 'error');
    },
  });

  const activeBorrowings = (borrowingsQuery.data ?? []).filter((b) => b.returnedAt === null);

  const metrics = [
    { label: 'Books', value: booksQuery.data?.totalElements ?? '—', to: '/admin/books' },
    { label: 'Authors', value: authorsQuery.data?.totalElements ?? '—', to: '/admin/authors' },
    {
      label: 'Publishers',
      value: publishersQuery.data?.totalElements ?? '—',
      to: '/admin/publishers',
    },
    { label: 'Genres', value: genresQuery.data?.length ?? '—', to: '/admin/genres' },
    { label: 'Members', value: membersQuery.data?.totalElements ?? '—', to: '/admin/members' },
    {
      label: 'Active Loans',
      value: borrowingsQuery.data ? activeBorrowings.length : '—',
      to: '/admin/borrowings',
    },
  ];

  return (
    <div className="space-y-8">
      <EditorialPageHeader
        eyebrow="Librarian Desk"
        title="Circulation & Catalogue Overview"
        subtitle="Monitor library holdings, metadata registries, and active circulation across the collection."
        actions={
          <>
            <Link to="/admin/books/new" className="btn-outline text-xs">
              + New Book
            </Link>
            <Link to="/admin/borrowings/new" className="btn-forest text-xs">
              Issue Book
            </Link>
          </>
        }
      />

      {borrowingsQuery.error && (
        <ErrorBanner error={borrowingsQuery.error} title="Failed to load dashboard metrics" />
      )}

      {/* Ruled CSS Grid Metrics Strip (Zero cards) */}
      <section
        aria-label="Catalogue counts"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-t border-l border-[var(--border-hairline)] bg-[var(--bg-surface)]"
      >
        {metrics.map((m) => (
          <Link
            key={m.label}
            to={m.to}
            className="p-4 border-r border-b border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)] transition-colors"
          >
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {m.label}
            </p>
            <p className="font-editorial text-3xl font-medium mt-1 text-[var(--ink-primary)]">
              {m.value}
            </p>
          </Link>
        ))}
      </section>

      <section>
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="text-xl font-medium">Active Borrowings</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Currently checked-out books awaiting return.
            </p>
          </div>
          <Link
            to="/admin/borrowings"
            className="font-mono-code text-xs text-[var(--accent-forest)] hover:underline"
          >
            All borrowings ({borrowingsQuery.data?.length ?? 0}) →
          </Link>
        </div>

        {borrowingsQuery.isLoading ? (
          <LoadingState message="Loading active borrowings…" />
        ) : activeBorrowings.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No active loans"
              description="All library copies are currently available on the shelf."
              action={
                <Link to="/admin/borrowings/new" className="btn-forest text-xs">
                  Issue a Book
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto mt-2">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Book</th>
                  <th>Member</th>
                  <th>Borrowed On</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {activeBorrowings.slice(0, 8).map((item) => (
                  <tr key={item.id}>
                    <td className="font-mono-code text-xs text-[var(--ink-muted)]">#{item.id}</td>
                    <td>
                      <StatusDot tone="borrowed" label="Checked Out" />
                    </td>
                    <td className="font-medium">
                      <Link
                        to={`/admin/books/${item.book.id}`}
                        className="hover:text-[var(--accent-forest)]"
                      >
                        {item.book.title}
                      </Link>
                    </td>
                    <td>
                      <Link
                        to={`/admin/members/${item.member.id}`}
                        className="hover:text-[var(--accent-forest)]"
                      >
                        {item.member.fullName}
                      </Link>
                    </td>
                    <td className="font-mono-code text-xs">{item.borrowedAt}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        disabled={returnMutation.isPending}
                        onClick={() => returnMutation.mutate(item.id)}
                        className="btn-outline !py-1 !px-2.5 text-xs"
                      >
                        Return
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
