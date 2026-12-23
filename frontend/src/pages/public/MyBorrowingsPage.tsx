import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { membersApi } from '../../api/members';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { StatusDot } from '../../components/ui/StatusDot';
import { EditorialPageHeader, EmptyState, LoadingState } from '../../components/ui/StateBlocks';

export function MyBorrowingsPage() {
  const [emailInput, setEmailInput] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const memberQuery = useQuery({
    queryKey: ['members', 'contact', submittedEmail],
    queryFn: () => membersApi.getByEmail(submittedEmail!),
    enabled: Boolean(submittedEmail),
    retry: false,
  });

  const activeBooksQuery = useQuery({
    queryKey: ['members', 'books', memberQuery.data?.id],
    queryFn: () => membersApi.getActiveBooks(memberQuery.data!.id),
    enabled: Boolean(memberQuery.data?.id),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed) return;
    setSubmittedEmail(trimmed);
  };

  return (
    <div className="max-w-4xl">
      <EditorialPageHeader
        eyebrow="Member Lookup · Read-Only"
        title="My Borrowings"
        subtitle="Look up your active borrowed books by registered member email. Book issues and returns are processed by the Librarian Desk."
      />

      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-2.5 pb-6 border-b border-[var(--border-hairline)]"
      >
        <input
          type="email"
          required
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
          placeholder="Enter registered member email (e.g. reader@example.com)…"
          className="editorial-input sm:max-w-md"
        />
        <button type="submit" className="btn-forest">
          <Search className="w-4 h-4" />
          <span>Look Up Member</span>
        </button>
      </form>

      {memberQuery.error && (
        <ErrorBanner error={memberQuery.error} title="Member lookup failed" />
      )}

      {memberQuery.isLoading && <LoadingState message="Looking up member record…" />}

      {memberQuery.data && (
        <div className="mt-6 space-y-6">
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 rounded-[2px] flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Member #{memberQuery.data.id}
              </p>
              <h2 className="text-2xl font-medium mt-0.5">{memberQuery.data.fullName}</h2>
              <p className="font-mono-code text-xs text-[var(--ink-secondary)] mt-1">
                {memberQuery.data.email} · {memberQuery.data.phone} · Joined{' '}
                {memberQuery.data.joinedOn}
              </p>
            </div>
            <StatusDot
              tone="available"
              label={`${activeBooksQuery.data?.length ?? 0} Active Loans`}
            />
          </div>

          {activeBooksQuery.error && <ErrorBanner error={activeBooksQuery.error} />}
          {activeBooksQuery.isLoading ? (
            <LoadingState message="Loading active borrowed books…" />
          ) : (activeBooksQuery.data?.length ?? 0) === 0 ? (
            <EmptyState
              title="No active borrowings"
              description="This member currently has no checked-out books."
            />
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
                  {activeBooksQuery.data!.map((book) => (
                    <tr key={book.id}>
                      <td>
                        <StatusDot tone="borrowed" label="Checked Out" />
                      </td>
                      <td className="font-medium">
                        <Link
                          to={`/books/${book.id}`}
                          className="hover:text-[var(--accent-forest)]"
                        >
                          {book.title}
                        </Link>
                      </td>
                      <td>{book.author.name}</td>
                      <td className="font-mono-code text-xs">{book.isbn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
