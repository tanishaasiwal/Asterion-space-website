import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteHeader } from './components/SiteHeader';
import { ScrollProgress } from './components/ScrollProgress';
import { HomePage } from './pages/HomePage';
import { StationPage } from './pages/StationPage';
import { LifeInOrbitPage } from './pages/LifeInOrbitPage';
import { MissionsPage } from './pages/MissionsPage';
import { MissionDetailPage } from './pages/MissionDetailPage';
import { TechnologyPage } from './pages/TechnologyPage';
import { ExploreEarthPage } from './pages/ExploreEarthPage';
import { GalleryPage } from './pages/GalleryPage';
import { AboutPage } from './pages/AboutPage';

function AppRoutes() {
  return (
    <>
      <SiteHeader />
      <ScrollProgress />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/station" element={<StationPage />} />
        <Route path="/life-in-orbit" element={<LifeInOrbitPage />} />
        <Route path="/missions" element={<MissionsPage />} />
        <Route path="/missions/:slug" element={<MissionDetailPage />} />
        <Route path="/technology" element={<TechnologyPage />} />
        <Route path="/explore-earth" element={<ExploreEarthPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
