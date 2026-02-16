import { BrowserRouter, Routes, Route } from 'react-router';
import { Layout } from '@/components/Layout';
import { DashboardPage } from '@/pages/DashboardPage';
import { SoundsPage } from '@/pages/SoundsPage';
import { SoundDetailPage } from '@/pages/SoundDetailPage';
import { NewSoundPage } from '@/pages/NewSoundPage';
import { SessionPage } from '@/pages/SessionPage';
import { ProgressPage } from '@/pages/ProgressPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/sounds" element={<SoundsPage />} />
          <Route path="/sounds/new" element={<NewSoundPage />} />
          <Route path="/sounds/:id" element={<SoundDetailPage />} />
          <Route path="/session/:soundId" element={<SessionPage />} />
          <Route path="/progress" element={<ProgressPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
