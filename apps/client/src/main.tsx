import { StrictMode } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import * as ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './styles.scss';

import App from './app/app';
import TspPage from './app/pages/tsp/tsp';
import ContinuousHopfieldPage from './app/pages/continuous-hopfield/continuous-hopfield';
import SupervisedLearningPage from './app/pages/supervised-learning/supervised-learning';
import QLearningPage from './app/pages/q-learning/q-learning';
import NotFound from './app/pages/not-found/not-found';

const queryClient = new QueryClient();

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

root.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
          <Routes>
            <Route path="/" element={<App />}>
              <Route index element={<SupervisedLearningPage />} />
              <Route path="/tsp" element={<TspPage />} />
              <Route path="/continuous-hopfield" element={<ContinuousHopfieldPage />} />
              <Route path="/supervised-learning" element={<SupervisedLearningPage />} />
              <Route path="/q-learning" element={<QLearningPage />} />
              <Route path="*" element={<NotFound/>} />
            </Route>
          </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
