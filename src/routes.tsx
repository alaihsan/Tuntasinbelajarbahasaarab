import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';

const Landing = lazy(() => import('@/pages/Landing'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Theory = lazy(() => import('@/pages/Theory'));
const Exercise = lazy(() => import('@/pages/Exercise'));
const Quiz = lazy(() => import('@/pages/Quiz'));
const Project = lazy(() => import('@/pages/Project'));
const Progress = lazy(() => import('@/pages/Progress'));
const Glossary = lazy(() => import('@/pages/Glossary'));
const Kamus = lazy(() => import('@/pages/Kamus'));
const Hafalan = lazy(() => import('@/pages/Hafalan'));
const Materi = lazy(() => import('@/pages/Materi'));
const MateriBab = lazy(() => import('@/pages/MateriBab'));
const Berita = lazy(() => import('@/pages/Berita'));
const BeritaBaca = lazy(() =>
  import('@/pages/BeritaBaca').then((m) => ({ default: m.BeritaBaca }))
);
const DialogBaca = lazy(() =>
  import('@/pages/BeritaBaca').then((m) => ({ default: m.DialogBaca }))
);

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<LoadingSkeleton />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(<Landing />) },
      { path: 'learn', element: withSuspense(<Dashboard />) },
      { path: 'learn/:moduleId/theory', element: withSuspense(<Theory />) },
      {
        path: 'learn/:moduleId/exercise/:exerciseId',
        element: withSuspense(<Exercise />),
      },
      { path: 'learn/:moduleId/quiz', element: withSuspense(<Quiz />) },
      { path: 'learn/:moduleId/project', element: withSuspense(<Project />) },
      { path: 'materi', element: withSuspense(<Materi />) },
      { path: 'materi/:id', element: withSuspense(<MateriBab />) },
      { path: 'berita', element: withSuspense(<Berita />) },
      { path: 'berita/:id', element: withSuspense(<BeritaBaca />) },
      { path: 'berita/dialog/:id', element: withSuspense(<DialogBaca />) },
      { path: 'progress', element: withSuspense(<Progress />) },
      { path: 'glossary', element: withSuspense(<Glossary />) },
      { path: 'kamus', element: withSuspense(<Kamus />) },
      { path: 'kamus/:huruf', element: withSuspense(<Kamus />) },
      { path: 'hafalan', element: withSuspense(<Hafalan />) },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
