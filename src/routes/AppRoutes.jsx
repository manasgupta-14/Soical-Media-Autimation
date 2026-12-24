import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PageLoader } from '../components/common/Loader.jsx';
import MainLayout from '../components/layout/MainLayout.jsx';
import Login from '../pages/Login.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

const Dashboard = lazy(() => import('../pages/Dashboard.jsx'));
const MediaLibrary = lazy(() => import('../pages/MediaLibrary.jsx'));
const MediaDetails = lazy(() => import('../pages/MediaDetails.jsx'));
const UploadMedia = lazy(() => import('../pages/UploadMedia.jsx'));
const Templates = lazy(() => import('../pages/Templates.jsx'));
const ThumbnailManager = lazy(() => import('../pages/ThumbnailManager.jsx'));
const PublishMedia = lazy(() => import('../pages/PublishMedia.jsx'));
const SocialAccounts = lazy(() => import('../pages/SocialAccounts.jsx'));
const PublishingHistory = lazy(() => import('../pages/PublishingHistory.jsx'));
const Settings = lazy(() => import('../pages/Settings.jsx'));
const PlatformLibrary = lazy(() => import('../pages/PlatformLibrary.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="media/:id" element={<MediaDetails />} />
          <Route path="upload" element={<UploadMedia />} />
          <Route path="templates" element={<Templates />} />
          <Route path="thumbnails" element={<ThumbnailManager />} />
          <Route path="publish" element={<PublishMedia />} />
          <Route path="accounts" element={<SocialAccounts />} />
          <Route path="history" element={<PublishingHistory />} />
          <Route path="library" element={<PlatformLibrary />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
