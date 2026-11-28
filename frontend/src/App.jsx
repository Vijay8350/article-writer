import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import PageArea, { pageKey } from './components/PageArea';
import { pages } from './pages/lazy';
import { useAuth } from './context/AuthContext';
import { showInstagram } from './lib/embedded';

// Pages load on demand (pages/lazy.js). App pages load inside Layout's own PageArea, so the
// menu stays; the outer one covers the public pages.
const {
  Dashboard, BusinessDna, GenerateArticle, ExistingArticles, ScheduledPosts, Campaigns,
  InstagramAccounts, InstagramScheduler, InstagramProductImages, SeoAutomation, InstagramStudio,
  InstagramCampaigns, InstagramComments, InstagramInsights, DataDeletion, PlanUsage, Admin, Settings,
  Workspaces, Members, Account, AcceptInvite, Landing, Login, Signup, Terms, Privacy,
} = pages;

function FullPageSpinner() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner spinner-lg" />
    </div>
  );
}

function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

// "/" — logged-out users see the marketing landing; logged-in users go to the app.
function RootRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Landing />;
}

// /login + /signup — bounce to /dashboard if already logged in.
function PublicOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

// Instagram pages: hidden inside the Shopify admin until the server turns them on, so a
// deep link lands on the dashboard (showInstagram in lib/embedded.js).
function InstagramOnly({ children }) {
  return showInstagram() ? children : <Navigate to="/dashboard" replace />;
}

// The outer PageArea starts fresh per public page, but keeps one key for every app page so
// Layout (menu, workspace data) isn't rebuilt on each menu click.
const PUBLIC_PAGES = new Set(['', 'login', 'signup', 'terms', 'privacy', 'data-deletion', 'accept-invite']);

export default function App() {
  const { pathname } = useLocation();
  const page = pageKey(pathname);
  return (
    <PageArea resetKey={PUBLIC_PAGES.has(page) ? page : 'app'} minHeight="100vh">
    <Routes>
      {/* Public marketing + auth */}
      <Route path="/" element={<RootRoute />} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/data-deletion" element={<DataDeletion />} />
      <Route path="/accept-invite/:token" element={<AcceptInvite />} />

      {/* Authenticated app — everything inside the sidebar Layout */}
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/business-dna" element={<BusinessDna />} />
        <Route path="/generate" element={<GenerateArticle />} />
        <Route path="/articles" element={<ExistingArticles />} />
        <Route path="/scheduled" element={<ScheduledPosts />} />
        <Route path="/campaigns" element={<Campaigns />} />
        <Route path="/instagram" element={<InstagramOnly><InstagramAccounts /></InstagramOnly>} />
        <Route path="/instagram-scheduler" element={<InstagramOnly><InstagramScheduler /></InstagramOnly>} />
        <Route path="/instagram-product-images" element={<InstagramOnly><InstagramProductImages /></InstagramOnly>} />
        <Route path="/seo" element={<SeoAutomation />} />
        <Route path="/instagram-studio" element={<InstagramOnly><InstagramStudio /></InstagramOnly>} />
        <Route path="/instagram-studio/:accountId" element={<InstagramOnly><InstagramStudio /></InstagramOnly>} />
        <Route path="/instagram-studio/:accountId/:tab" element={<InstagramOnly><InstagramStudio /></InstagramOnly>} />
        <Route path="/instagram-campaigns" element={<InstagramOnly><InstagramCampaigns /></InstagramOnly>} />
        <Route path="/instagram-comments" element={<InstagramOnly><InstagramComments /></InstagramOnly>} />
        <Route path="/instagram-insights" element={<InstagramOnly><InstagramInsights /></InstagramOnly>} />
        <Route path="/plan" element={<PlanUsage />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/workspaces" element={<Workspaces />} />
        <Route path="/members" element={<Members />} />
        <Route path="/account" element={<Account />} />
      </Route>

      {/* Anything else → landing for public, dashboard for authed */}
      <Route path="*" element={<RootRoute />} />
    </Routes>
    </PageArea>
  );
}
