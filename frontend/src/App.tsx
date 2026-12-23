import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { CatalogPage } from './pages/public/CatalogPage';
import { BookDetailPage } from './pages/public/BookDetailPage';
import { AuthorsBrowsePage, AuthorDetailPublicPage } from './pages/public/AuthorsBrowsePage';
import { GenresBrowsePage, GenreDetailPublicPage } from './pages/public/GenresBrowsePage';
import {
  PublishersBrowsePage,
  PublisherDetailPublicPage,
} from './pages/public/PublishersBrowsePage';
import { MyBorrowingsPage } from './pages/public/MyBorrowingsPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import {
  AdminBookDetailPage,
  AdminBookFormPage,
  AdminBooksListPage,
} from './pages/admin/AdminBooksPages';
import {
  AdminAuthorDetailPage,
  AdminAuthorFormPage,
  AdminAuthorsListPage,
} from './pages/admin/AdminAuthorsPages';
import {
  AdminPublisherDetailPage,
  AdminPublisherFormPage,
  AdminPublishersListPage,
} from './pages/admin/AdminPublishersPages';
import {
  AdminGenreDetailPage,
  AdminGenreFormPage,
  AdminGenresListPage,
} from './pages/admin/AdminGenresPages';
import {
  AdminMemberDetailPage,
  AdminMemberFormPage,
  AdminMembersListPage,
} from './pages/admin/AdminMembersPages';
import {
  AdminBorrowingDetailPage,
  AdminBorrowingNewPage,
  AdminBorrowingsListPage,
} from './pages/admin/AdminBorrowingsPages';
import { AdminRoutesInspectorPage } from './pages/admin/AdminRoutesInspectorPage';
import { ErrorPage } from './pages/errors/ErrorPage';
import { RouteErrorBoundary } from './pages/errors/RouteErrorBoundary';

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: '/', element: <CatalogPage /> },
      { path: '/books', element: <CatalogPage /> },
      { path: '/books/:id', element: <BookDetailPage /> },
      { path: '/authors', element: <AuthorsBrowsePage /> },
      { path: '/authors/:id', element: <AuthorDetailPublicPage /> },
      { path: '/genres', element: <GenresBrowsePage /> },
      { path: '/genres/:id', element: <GenreDetailPublicPage /> },
      { path: '/publishers', element: <PublishersBrowsePage /> },
      { path: '/publishers/:id', element: <PublisherDetailPublicPage /> },
      { path: '/my-borrowings', element: <MyBorrowingsPage /> },
      { path: '/400', element: <ErrorPage code={400} /> },
      { path: '/404', element: <ErrorPage code={404} /> },
      { path: '/409', element: <ErrorPage code={409} /> },
      { path: '/500', element: <ErrorPage code={500} /> },
      { path: '*', element: <ErrorPage code={404} /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <AdminOverviewPage /> },
      { path: 'books', element: <AdminBooksListPage /> },
      { path: 'books/new', element: <AdminBookFormPage /> },
      { path: 'books/:id', element: <AdminBookDetailPage /> },
      { path: 'books/:id/edit', element: <AdminBookFormPage /> },

      { path: 'authors', element: <AdminAuthorsListPage /> },
      { path: 'authors/new', element: <AdminAuthorFormPage /> },
      { path: 'authors/:id', element: <AdminAuthorDetailPage /> },
      { path: 'authors/:id/edit', element: <AdminAuthorFormPage /> },

      { path: 'publishers', element: <AdminPublishersListPage /> },
      { path: 'publishers/new', element: <AdminPublisherFormPage /> },
      { path: 'publishers/:id', element: <AdminPublisherDetailPage /> },
      { path: 'publishers/:id/edit', element: <AdminPublisherFormPage /> },

      { path: 'genres', element: <AdminGenresListPage /> },
      { path: 'genres/new', element: <AdminGenreFormPage /> },
      { path: 'genres/:id', element: <AdminGenreDetailPage /> },
      { path: 'genres/:id/edit', element: <AdminGenreFormPage /> },

      { path: 'members', element: <AdminMembersListPage /> },
      { path: 'members/new', element: <AdminMemberFormPage /> },
      { path: 'members/:id', element: <AdminMemberDetailPage /> },
      { path: 'members/:id/edit', element: <AdminMemberFormPage /> },

      { path: 'borrowings', element: <AdminBorrowingsListPage /> },
      { path: 'borrowings/new', element: <AdminBorrowingNewPage /> },
      { path: 'borrowings/:id', element: <AdminBorrowingDetailPage /> },

      { path: 'routes', element: <AdminRoutesInspectorPage /> },
      { path: '*', element: <ErrorPage code={404} /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
