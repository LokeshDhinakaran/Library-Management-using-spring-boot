import { useState } from 'react';
import axios from 'axios';
import { Play } from 'lucide-react';
import { apiClient, parseApiError } from '../../api/client';
import { StatusDot } from '../../components/ui/StatusDot';
import { TagChip } from '../../components/ui/TagChip';
import { EditorialPageHeader } from '../../components/ui/StateBlocks';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface EndpointSpec {
  id: string;
  controller:
    | 'AuthorController'
    | 'BookController'
    | 'BorrowingController'
    | 'GenreController'
    | 'MemberController'
    | 'PublisherController';
  method: HttpMethod;
  path: string;
  summary: string;
  pathVars?: Record<string, string>;
  queryParams?: Record<string, string>;
  validBody?: string;
  errorPreset?: {
    label: string;
    pathVars?: Record<string, string>;
    queryParams?: Record<string, string>;
    body?: string;
  };
}

const ENDPOINTS: EndpointSpec[] = [
  // AuthorController (7)
  {
    id: 'authors-create',
    controller: 'AuthorController',
    method: 'POST',
    path: '/authors/create',
    summary: 'Create author',
    validBody: JSON.stringify(
      { name: 'Ursula K. Le Guin', email: `ursula.${Date.now()}@example.com`, nationality: 'American' },
      null,
      2
    ),
    errorPreset: {
      label: '400 Blank / Invalid Email',
      body: JSON.stringify({ name: '', email: 'not-an-email', nationality: '' }, null, 2),
    },
  },
  {
    id: 'authors-list',
    controller: 'AuthorController',
    method: 'GET',
    path: '/authors',
    summary: 'Get all authors',
  },
  {
    id: 'authors-get',
    controller: 'AuthorController',
    method: 'GET',
    path: '/authors/{id}',
    summary: 'Get author by ID',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'authors-update',
    controller: 'AuthorController',
    method: 'PUT',
    path: '/authors/{id}',
    summary: 'Update author by ID',
    pathVars: { id: '1' },
    validBody: JSON.stringify(
      { name: 'Updated Author', email: 'updated.author@example.com', nationality: 'British' },
      null,
      2
    ),
    errorPreset: {
      label: '404 Missing ID',
      pathVars: { id: '999999' },
      body: JSON.stringify({ name: 'Ghost Author', email: 'ghost@example.com' }, null, 2),
    },
  },
  {
    id: 'authors-delete',
    controller: 'AuthorController',
    method: 'DELETE',
    path: '/authors/{id}',
    summary: 'Delete author by ID',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'authors-books',
    controller: 'AuthorController',
    method: 'GET',
    path: '/authors/{id}/books',
    summary: 'Get books by author',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'authors-page',
    controller: 'AuthorController',
    method: 'GET',
    path: '/authors/page',
    summary: 'Paginated authors',
    queryParams: { page: '0', size: '10' },
    errorPreset: { label: '400 Size > 100', queryParams: { page: '0', size: '500' } },
  },

  // BookController (13)
  {
    id: 'books-create',
    controller: 'BookController',
    method: 'POST',
    path: '/books',
    summary: 'Create book (uses author_id & publisher_id)',
    validBody: JSON.stringify(
      {
        title: `The Left Hand of Darkness ${Date.now()}`,
        isbn: `978044147812${Math.floor(Math.random() * 10)}`,
        publishedYear: '1969-03-01',
        author_id: 1,
        publisher_id: 1,
      },
      null,
      2
    ),
    errorPreset: {
      label: '400 Short ISBN / Future Date',
      body: JSON.stringify(
        {
          title: 'X',
          isbn: '123',
          publishedYear: '2099-01-01',
          author_id: 1,
          publisher_id: 1,
        },
        null,
        2
      ),
    },
  },
  { id: 'books-list', controller: 'BookController', method: 'GET', path: '/books', summary: 'Get all books' },
  {
    id: 'books-get',
    controller: 'BookController',
    method: 'GET',
    path: '/books/{id}',
    summary: 'Get book by ID',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'books-update',
    controller: 'BookController',
    method: 'PUT',
    path: '/books/{id}',
    summary: 'Update book',
    pathVars: { id: '1' },
    validBody: JSON.stringify(
      {
        title: 'Updated Book Title',
        isbn: '9780143127741',
        publishedYear: '2020-05-01',
        author_id: 1,
        publisher_id: 1,
      },
      null,
      2
    ),
    errorPreset: {
      label: '404 Missing ID',
      pathVars: { id: '999999' },
      body: JSON.stringify(
        {
          title: 'Valid Title',
          isbn: '9780143127741',
          publishedYear: '2020-05-01',
          author_id: 1,
          publisher_id: 1,
        },
        null,
        2
      ),
    },
  },
  {
    id: 'books-delete',
    controller: 'BookController',
    method: 'DELETE',
    path: '/books/{id}',
    summary: 'Delete book',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'books-members',
    controller: 'BookController',
    method: 'GET',
    path: '/books/{id}/members',
    summary: 'Borrow history members for book',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'books-by-author',
    controller: 'BookController',
    method: 'GET',
    path: '/books/author/{authorId}',
    summary: 'Books by author ID',
    pathVars: { authorId: '1' },
    errorPreset: { label: '404 Missing Author', pathVars: { authorId: '999999' } },
  },
  {
    id: 'books-by-publisher',
    controller: 'BookController',
    method: 'GET',
    path: '/books/publisher/{publisherId}',
    summary: 'Books by publisher ID',
    pathVars: { publisherId: '1' },
    errorPreset: { label: '404 Missing Publisher', pathVars: { publisherId: '999999' } },
  },
  {
    id: 'books-by-genre',
    controller: 'BookController',
    method: 'GET',
    path: '/books/genre/{genreId}',
    summary: 'Books by genre ID',
    pathVars: { genreId: '1' },
    errorPreset: { label: '404 Missing Genre', pathVars: { genreId: '999999' } },
  },
  {
    id: 'books-page',
    controller: 'BookController',
    method: 'GET',
    path: '/books/page',
    summary: 'Paginated books',
    queryParams: { page: '0', size: '10' },
    errorPreset: { label: '400 Negative Page', queryParams: { page: '-1', size: '10' } },
  },
  {
    id: 'books-search',
    controller: 'BookController',
    method: 'GET',
    path: '/books/search',
    summary: 'Search books by title keyword',
    queryParams: { keyword: 'a' },
    errorPreset: { label: '400 Missing keyword param', queryParams: {} },
  },
  {
    id: 'books-add-genre',
    controller: 'BookController',
    method: 'POST',
    path: '/books/{bookId}/genres/{genreId}',
    summary: 'Attach genre to book',
    pathVars: { bookId: '1', genreId: '1' },
    errorPreset: { label: '404 Missing Book/Genre', pathVars: { bookId: '999999', genreId: '1' } },
  },
  {
    id: 'books-remove-genre',
    controller: 'BookController',
    method: 'DELETE',
    path: '/books/{bookId}/genres/{genreId}',
    summary: 'Remove genre from book',
    pathVars: { bookId: '1', genreId: '1' },
    errorPreset: { label: '404 Missing Book/Genre', pathVars: { bookId: '999999', genreId: '1' } },
  },

  // BorrowingController (5)
  {
    id: 'borrowings-create',
    controller: 'BorrowingController',
    method: 'POST',
    path: '/borrowings',
    summary: 'Issue book (uses memberid & bookid)',
    validBody: JSON.stringify({ memberid: 1, bookid: 1 }, null, 2),
    errorPreset: { label: '400 Null Fields', body: JSON.stringify({ memberid: null, bookid: null }, null, 2) },
  },
  {
    id: 'borrowings-list',
    controller: 'BorrowingController',
    method: 'GET',
    path: '/borrowings',
    summary: 'Get all borrowings',
  },
  {
    id: 'borrowings-get',
    controller: 'BorrowingController',
    method: 'GET',
    path: '/borrowings/{id}',
    summary: 'Get borrowing by ID',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'borrowings-return',
    controller: 'BorrowingController',
    method: 'PUT',
    path: '/borrowings/{id}/return',
    summary: 'Return borrowed book',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'borrowings-delete',
    controller: 'BorrowingController',
    method: 'DELETE',
    path: '/borrowings/{id}',
    summary: 'Delete returned borrowing',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },

  // GenreController (6)
  {
    id: 'genres-create',
    controller: 'GenreController',
    method: 'POST',
    path: '/genres',
    summary: 'Create genre',
    validBody: JSON.stringify({ name: `Speculative ${Date.now()}` }, null, 2),
    errorPreset: { label: '400 Blank Name', body: JSON.stringify({ name: '' }, null, 2) },
  },
  { id: 'genres-list', controller: 'GenreController', method: 'GET', path: '/genres', summary: 'Get all genres' },
  {
    id: 'genres-get',
    controller: 'GenreController',
    method: 'GET',
    path: '/genres/{id}',
    summary: 'Get genre by ID',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'genres-update',
    controller: 'GenreController',
    method: 'PUT',
    path: '/genres/{id}',
    summary: 'Update genre',
    pathVars: { id: '1' },
    validBody: JSON.stringify({ name: 'Literary Fiction' }, null, 2),
    errorPreset: {
      label: '404 Missing ID',
      pathVars: { id: '999999' },
      body: JSON.stringify({ name: 'Valid Genre' }, null, 2),
    },
  },
  {
    id: 'genres-delete',
    controller: 'GenreController',
    method: 'DELETE',
    path: '/genres/{id}',
    summary: 'Delete genre',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'genres-books',
    controller: 'GenreController',
    method: 'GET',
    path: '/genres/{id}/books',
    summary: 'Get books in genre',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },

  // MemberController (8)
  {
    id: 'members-create',
    controller: 'MemberController',
    method: 'POST',
    path: '/members',
    summary: 'Register member',
    validBody: JSON.stringify(
      {
        fullName: 'Ada Lovelace',
        email: `ada.${Date.now()}@example.com`,
        phone: `${Math.floor(1000000000 + Math.random() * 8999999999)}`,
        joinedOn: new Date().toISOString().slice(0, 10),
      },
      null,
      2
    ),
    errorPreset: {
      label: '400 Invalid Phone & Email',
      body: JSON.stringify(
        { fullName: 'A', email: 'bad', phone: '123', joinedOn: '2026-01-01' },
        null,
        2
      ),
    },
  },
  { id: 'members-list', controller: 'MemberController', method: 'GET', path: '/members', summary: 'Get all members' },
  {
    id: 'members-get',
    controller: 'MemberController',
    method: 'GET',
    path: '/members/{id}',
    summary: 'Get member by ID',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'members-update',
    controller: 'MemberController',
    method: 'PUT',
    path: '/members/{id}',
    summary: 'Update member',
    pathVars: { id: '1' },
    validBody: JSON.stringify(
      {
        fullName: 'Updated Member',
        email: 'updated.member@example.com',
        phone: '9876543210',
        joinedOn: '2026-01-01',
      },
      null,
      2
    ),
    errorPreset: {
      label: '404 Missing ID',
      pathVars: { id: '999999' },
      body: JSON.stringify(
        {
          fullName: 'Ghost Member',
          email: 'ghost@example.com',
          phone: '9876543210',
          joinedOn: '2026-01-01',
        },
        null,
        2
      ),
    },
  },
  {
    id: 'members-delete',
    controller: 'MemberController',
    method: 'DELETE',
    path: '/members/{id}',
    summary: 'Delete member',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'members-books',
    controller: 'MemberController',
    method: 'GET',
    path: '/members/{id}/books',
    summary: 'Active borrowed books for member',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'members-contact',
    controller: 'MemberController',
    method: 'GET',
    path: '/members/contact',
    summary: 'Lookup member by email',
    queryParams: { email: 'ada@example.com' },
    errorPreset: { label: '404 Unknown Email', queryParams: { email: 'nobody.exists@example.com' } },
  },
  {
    id: 'members-page',
    controller: 'MemberController',
    method: 'GET',
    path: '/members/page',
    summary: 'Paginated members (id DESC)',
    queryParams: { page: '0', size: '10' },
    errorPreset: { label: '400 Size > 100', queryParams: { page: '0', size: '250' } },
  },

  // PublisherController (6)
  {
    id: 'publishers-create',
    controller: 'PublisherController',
    method: 'POST',
    path: '/publishers',
    summary: 'Create publisher',
    validBody: JSON.stringify({ name: `Faber Press ${Date.now()}`, city: 'London' }, null, 2),
    errorPreset: { label: '400 Blank Name', body: JSON.stringify({ name: '', city: 'London' }, null, 2) },
  },
  {
    id: 'publishers-list',
    controller: 'PublisherController',
    method: 'GET',
    path: '/publishers',
    summary: 'Get all publishers',
  },
  {
    id: 'publishers-get',
    controller: 'PublisherController',
    method: 'GET',
    path: '/publishers/{id}',
    summary: 'Get publisher by ID',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'publishers-update',
    controller: 'PublisherController',
    method: 'PUT',
    path: '/publishers/{id}',
    summary: 'Update publisher (includes city)',
    pathVars: { id: '1' },
    validBody: JSON.stringify({ name: 'Penguin Classics', city: 'New York' }, null, 2),
    errorPreset: {
      label: '404 Missing ID',
      pathVars: { id: '999999' },
      body: JSON.stringify({ name: 'Missing Pub', city: 'Boston' }, null, 2),
    },
  },
  {
    id: 'publishers-delete',
    controller: 'PublisherController',
    method: 'DELETE',
    path: '/publishers/{id}',
    summary: 'Delete publisher',
    pathVars: { id: '1' },
    errorPreset: { label: '404 Missing ID', pathVars: { id: '999999' } },
  },
  {
    id: 'publishers-page',
    controller: 'PublisherController',
    method: 'GET',
    path: '/publishers/page',
    summary: 'Paginated publishers (id ASC)',
    queryParams: { page: '0', size: '10' },
    errorPreset: { label: '400 Size > 100', queryParams: { page: '0', size: '500' } },
  },
];

const CONTROLLERS = [
  'All',
  'AuthorController',
  'BookController',
  'BorrowingController',
  'GenreController',
  'MemberController',
  'PublisherController',
] as const;

interface ExecutionResult {
  status: number;
  ok: boolean;
  durationMs: number;
  url: string;
  body: string;
}

export function AdminRoutesInspectorPage() {
  const [selectedController, setSelectedController] =
    useState<(typeof CONTROLLERS)[number]>('All');
  const [selectedId, setSelectedId] = useState<string>(ENDPOINTS[0].id);

  const selected = ENDPOINTS.find((e) => e.id === selectedId) ?? ENDPOINTS[0];

  const [pathVars, setPathVars] = useState<Record<string, string>>(selected.pathVars ?? {});
  const [queryParams, setQueryParams] = useState<Record<string, string>>(
    selected.queryParams ?? {}
  );
  const [jsonBody, setJsonBody] = useState<string>(selected.validBody ?? '');
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);

  const selectEndpoint = (ep: EndpointSpec) => {
    setSelectedId(ep.id);
    setPathVars({ ...(ep.pathVars ?? {}) });
    setQueryParams({ ...(ep.queryParams ?? {}) });
    setJsonBody(ep.validBody ?? '');
    setResult(null);
  };

  const applyValidPreset = () => {
    setPathVars({ ...(selected.pathVars ?? {}) });
    setQueryParams({ ...(selected.queryParams ?? {}) });
    setJsonBody(selected.validBody ?? '');
  };

  const applyErrorPreset = () => {
    if (!selected.errorPreset) return;
    if (selected.errorPreset.pathVars) setPathVars({ ...selected.errorPreset.pathVars });
    if (selected.errorPreset.queryParams) setQueryParams({ ...selected.errorPreset.queryParams });
    if (selected.errorPreset.body !== undefined) setJsonBody(selected.errorPreset.body);
  };

  const resolveUrl = (): string => {
    let resolved = selected.path;
    for (const [k, v] of Object.entries(pathVars)) {
      resolved = resolved.replace(`{${k}}`, encodeURIComponent(v || ''));
    }
    return resolved;
  };

  const executeRequest = async () => {
    setIsSending(true);
    const url = resolveUrl();
    const start = performance.now();

    try {
      let parsedBody: unknown = undefined;
      if ((selected.method === 'POST' || selected.method === 'PUT') && jsonBody.trim()) {
        parsedBody = JSON.parse(jsonBody);
      }

      const cleanParams: Record<string, string> = {};
      for (const [k, v] of Object.entries(queryParams)) {
        if (v !== '') cleanParams[k] = v;
      }

      const response = await apiClient.request({
        method: selected.method,
        url,
        params: Object.keys(cleanParams).length > 0 ? cleanParams : undefined,
        data: parsedBody,
      });

      const durationMs = Math.round(performance.now() - start);
      setResult({
        status: response.status,
        ok: true,
        durationMs,
        url: `${selected.method} ${url}`,
        body:
          response.data === '' || response.data === undefined
            ? '(204 No Content)'
            : JSON.stringify(response.data, null, 2),
      });
    } catch (err) {
      const durationMs = Math.round(performance.now() - start);
      if (axios.isAxiosError(err) && err.response) {
        setResult({
          status: err.response.status,
          ok: false,
          durationMs,
          url: `${selected.method} ${url}`,
          body: JSON.stringify(err.response.data ?? parseApiError(err), null, 2),
        });
      } else {
        const parsed = parseApiError(err);
        setResult({
          status: parsed.status,
          ok: false,
          durationMs,
          url: `${selected.method} ${url}`,
          body: JSON.stringify(parsed, null, 2),
        });
      }
    } finally {
      setIsSending(false);
    }
  };

  const visibleEndpoints =
    selectedController === 'All'
      ? ENDPOINTS
      : ENDPOINTS.filter((e) => e.controller === selectedController);

  return (
    <div className="space-y-6">
      <EditorialPageHeader
        eyebrow={`Route & Error Verification · ${ENDPOINTS.length} Backend Endpoints`}
        title="API Route Inspector"
        subtitle="Test every controller route live through the Vite `/api` proxy, verify DTO contracts, and trigger 400 / 404 / 409 error responses."
      />

      <div className="flex flex-wrap gap-1.5 pb-4 border-b border-[var(--border-hairline)]">
        {CONTROLLERS.map((ctrl) => (
          <button
            key={ctrl}
            type="button"
            onClick={() => setSelectedController(ctrl)}
            className={
              selectedController === ctrl
                ? 'btn-forest !py-1 !px-2.5 text-xs'
                : 'btn-outline !py-1 !px-2.5 text-xs'
            }
          >
            {ctrl}
          </button>
        ))}
      </div>

      {/* 2-Column Inspector CSS Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] max-h-[640px] overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {visibleEndpoints.map((ep) => {
            const active = ep.id === selected.id;
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => selectEndpoint(ep)}
                className={`w-full text-left px-3.5 py-2.5 cursor-pointer transition-colors ${
                  active ? 'bg-[var(--accent-forest-tint)]' : 'hover:bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <TagChip active={active}>{ep.method}</TagChip>
                  <span className="font-mono-code text-[10px] text-[var(--ink-muted)]">
                    {ep.controller.replace('Controller', '')}
                  </span>
                </div>
                <p className="font-mono-code text-xs mt-1.5 text-[var(--ink-primary)] break-all">
                  {ep.path}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">{ep.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Request & Response Workbench */}
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 rounded-[2px] space-y-5">
          <div className="pb-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <TagChip active>{selected.method}</TagChip>
                <code className="font-mono-code text-sm font-medium">{selected.path}</code>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                {selected.controller} · {selected.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(selected.validBody || selected.pathVars || selected.queryParams) && (
                <button type="button" onClick={applyValidPreset} className="btn-outline text-xs">
                  Load Valid Preset
                </button>
              )}
              {selected.errorPreset && (
                <button
                  type="button"
                  onClick={applyErrorPreset}
                  className="btn-danger-outline text-xs"
                >
                  {selected.errorPreset.label}
                </button>
              )}
              <button
                type="button"
                disabled={isSending}
                onClick={executeRequest}
                className="btn-forest text-xs"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isSending ? 'Sending…' : 'Send Request'}</span>
              </button>
            </div>
          </div>

          {selected.pathVars && (
            <div className="space-y-2">
              <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Path Variables
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.keys(selected.pathVars).map((key) => (
                  <label key={key} className="block text-xs">
                    <span className="font-mono-code text-[var(--ink-secondary)]">{key}</span>
                    <input
                      type="text"
                      value={pathVars[key] ?? ''}
                      onChange={(e) => setPathVars({ ...pathVars, [key]: e.target.value })}
                      className="editorial-input font-mono-code mt-1"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {selected.queryParams && (
            <div className="space-y-2">
              <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Query Parameters
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.keys(selected.queryParams).map((key) => (
                  <label key={key} className="block text-xs">
                    <span className="font-mono-code text-[var(--ink-secondary)]">{key}</span>
                    <input
                      type="text"
                      value={queryParams[key] ?? ''}
                      onChange={(e) => setQueryParams({ ...queryParams, [key]: e.target.value })}
                      placeholder="(leave empty to omit)"
                      className="editorial-input font-mono-code mt-1"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {(selected.method === 'POST' || selected.method === 'PUT') &&
            selected.validBody !== undefined && (
              <div className="space-y-2">
                <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  JSON Request Body
                </p>
                <textarea
                  rows={7}
                  value={jsonBody}
                  onChange={(e) => setJsonBody(e.target.value)}
                  className="editorial-input font-mono-code text-xs leading-relaxed"
                />
              </div>
            )}

          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Response
              </p>
              {result && (
                <div className="flex items-center gap-3">
                  <StatusDot
                    tone={result.ok ? 'available' : 'error'}
                    label={`HTTP ${result.status}`}
                  />
                  <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                    {result.durationMs} ms · {result.url}
                  </span>
                </div>
              )}
            </div>

            <pre className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] font-mono-code text-xs overflow-x-auto max-h-96 leading-relaxed">
              {result ? result.body : 'Click "Send Request" to inspect the live backend response.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
