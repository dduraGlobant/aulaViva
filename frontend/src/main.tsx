import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import App from './App';
import { trpc } from './trpc';
import { useAuthStore } from './store/auth';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function TrpcProvider({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  const trpcClient = React.useMemo(
    () =>
      trpc.createClient({
        links: [
          httpBatchLink({
            url: '/trpc',
            headers: () => (token ? { Authorization: `Bearer ${token}` } : {}),
          }),
        ],
      }),
    [token]
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <TrpcProvider>
        <App />
      </TrpcProvider>
    </BrowserRouter>
  </React.StrictMode>
);
