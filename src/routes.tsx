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
const Hafalan = lazy(() => import('@/pages/Hafalan'));
const SampleNews = lazy(() => import('@/pages/SampleNews'));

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
      { path: 'berita', element: withSuspense(<SampleNews />) },
      { path: 'progress', element: withSuspense(<Progress />) },
      { path: 'glossary', element: withSuspense(<Glossary />) },
      { path: 'hafalan', element: withSuspense(<Hafalan />) },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
