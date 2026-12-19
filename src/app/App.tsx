import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router';
import { RouteShell } from '../components/layout/RouteShell';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/RoutePlaceholders';
import { NewsPage } from '../pages/NewsPage';
import { CategoryPage } from '../pages/CategoryPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<RouteShell />}>
            <Route index element={<HomePage />} />
            <Route path="category/:category" element={<CategoryPage />} />
            <Route path="news/:id" element={<NewsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
