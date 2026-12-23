import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { booksApi } from '../../api/books';
import { borrowingsApi } from '../../api/borrowings';
import { useApiErrorRedirect } from '../../hooks/useApiErrorRedirect';
import { StatusDot } from '../../components/ui/StatusDot';
import { TagChip } from '../../components/ui/TagChip';
import { LoadingState } from '../../components/ui/StateBlocks';

export function BookDetailPage() {
  const { id } = useParams();

  const bookQuery = useQuery({
    queryKey: ['books', 'detail', id],
    queryFn: () => booksApi.getById(id!),
    enabled: Boolean(id),
    retry: false,
  });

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

  if (bookQuery.isLoading) {
    return <LoadingState message="Loading book edition record…" />;
  }

  const book = bookQuery.data;
  if (!book) return null;

  const activeBorrowing = (borrowingsQuery.data ?? []).find(
    (b) => b.book.id === book.id && b.returnedAt === null
  );

  return (
    <div>
      <div className="mb-6">
        <Link
          to="/books"
          className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalogue</span>
        </Link>
      </div>

      {/* 2fr 1fr Asymmetric Editorial CSS Grid */}
      <div className="public-detail-grid">
        <section className="space-y-6">
          <header className="pb-6 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3 mb-3">
              <StatusDot
                tone={activeBorrowing ? 'borrowed' : 'available'}
                label={activeBorrowing ? 'Checked Out' : 'Available'}
              />
              <span className="font-mono-code text-xs text-[var(--ink-muted)]">
                Record #{book.id}
              </span>
            </div>

            <h1 className="text-4xl font-medium text-[var(--ink-primary)] leading-tight">
              {book.title}
            </h1>
            <p className="mt-2 text-base text-[var(--ink-secondary)]">
              Written by{' '}
              <Link
                to={`/authors/${book.author.id}`}
                className="text-[var(--accent-forest)] underline underline-offset-4"
              >
                {book.author.name}
              </Link>
            </p>
          </header>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 py-2 border-b border-[var(--border-hairline)] pb-6">
            <div>
              <dt className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                ISBN
              </dt>
              <dd className="mt-1 font-mono-code text-sm text-[var(--ink-primary)]">{book.isbn}</dd>
            </div>
            <div>
              <dt className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Published Date
              </dt>
              <dd className="mt-1 font-mono-code text-sm text-[var(--ink-primary)]">
                {book.publishedYear}
              </dd>
            </div>
            <div>
              <dt className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Author
              </dt>
              <dd className="mt-1 text-sm">
                <Link to={`/authors/${book.author.id}`} className="hover:text-[var(--accent-forest)]">
                  {book.author.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Publisher
              </dt>
              <dd className="mt-1 text-sm">
                <Link
                  to={`/publishers/${book.publisher.id}`}
                  className="hover:text-[var(--accent-forest)]"
                >
                  {book.publisher.name}
                </Link>
              </dd>
            </div>
          </dl>

          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
              Genres
            </p>
            {book.genres && book.genres.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {book.genres.map((g) => (
                  <Link key={g.id} to={`/genres/${g.id}`}>
                    <TagChip>{g.name}</TagChip>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--ink-muted)]">No genres assigned.</p>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap gap-3">
            <Link to={`/admin/books/${book.id}`} className="btn-outline text-xs">
              Inspect / Edit in Librarian Desk
            </Link>
          </div>
        </section>

        {/* Right 1fr Rail: Live Availability & Raw Borrowing History */}
        <aside className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 rounded-[2px] space-y-5">
          <div className="pb-4 border-b border-[var(--border-hairline)]">
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Reading Room Status
            </p>
            <div className="mt-2">
              <StatusDot
                tone={activeBorrowing ? 'borrowed' : 'available'}
                label={activeBorrowing ? 'Currently Checked Out' : 'Available on Shelf'}
              />
            </div>
            {activeBorrowing ? (
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                Borrowed since{' '}
                <span className="font-mono-code">{activeBorrowing.borrowedAt}</span>. Circulation
                returns are processed at the{' '}
                <Link to="/admin/borrowings" className="underline text-[var(--accent-forest)]">
                  Librarian Desk
                </Link>
                .
              </p>
            ) : (
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                Available for issue at the{' '}
                <Link to="/admin/borrowings/new" className="underline text-[var(--accent-forest)]">
                  Librarian Desk
                </Link>
                .
              </p>
            )}
          </div>

          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
              Borrower History ({membersQuery.data?.length ?? 0})
            </p>
            {membersQuery.isLoading ? (
              <p className="text-xs font-mono-code text-[var(--ink-muted)]">Loading history…</p>
            ) : (membersQuery.data?.length ?? 0) === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">No recorded borrowings yet.</p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
                {membersQuery.data!.map((member, index) => (
                  <li key={`${member.id}-${index}`} className="py-2.5 text-xs">
                    <p className="font-medium text-[var(--ink-primary)]">{member.fullName}</p>
                    <p className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                      {member.email}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
