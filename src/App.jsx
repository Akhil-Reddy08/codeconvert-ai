import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext.jsx';
import { Layout } from './components/Layout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ConverterPage } from './pages/ConverterPage.jsx';
import { ComparePage } from './pages/ComparePage.jsx';
import { ExplainerPage } from './pages/ExplainerPage.jsx';
import { LearnPage } from './pages/LearnPage.jsx';
import { ExamplesPage } from './pages/ExamplesPage.jsx';
import { HistoryPage } from './pages/HistoryPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/convert" element={<ConverterPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/explain" element={<ExplainerPage />} />
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/examples" element={<ExamplesPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
