import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { ExplorePune } from './pages/ExplorePune';
import { SelectedLocation } from './pages/SelectedLocation';
import { WhatIfSimulation } from './pages/WhatIfSimulation';
import { SiteComparison } from './pages/SiteComparison';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/explore" element={<ExplorePune />} />
        <Route path="/location" element={<SelectedLocation />} />
        <Route path="/location/:siteId" element={<SelectedLocation />} />
        <Route path="/simulation" element={<WhatIfSimulation />} />
        <Route path="/compare" element={<SiteComparison />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
