import { lazy } from 'react';

// Every page is its own chunk, so the first visit (and opening the app inside the
// Shopify admin) only downloads the page on screen. Once the app is up, Layout warms the
// other app pages in idle time (preloadAppPages) so moving between them stays instant.
const loaders = {
  Dashboard: () => import('./Dashboard'),
  BusinessDna: () => import('./BusinessDna'),
  GenerateArticle: () => import('./GenerateArticle'),
  ExistingArticles: () => import('./ExistingArticles'),
  ScheduledPosts: () => import('./ScheduledPosts'),
  Campaigns: () => import('./Campaigns'),
  SeoAutomation: () => import('./SeoAutomation'),
  PlanUsage: () => import('./PlanUsage'),
  Settings: () => import('./Settings'),
  Workspaces: () => import('./Workspaces'),
  Members: () => import('./Members'),
  Account: () => import('./Account'),
  Admin: () => import('./Admin'),
  InstagramAccounts: () => import('./InstagramAccounts'),
  InstagramScheduler: () => import('./InstagramScheduler'),
  InstagramProductImages: () => import('./InstagramProductImages'),
  InstagramStudio: () => import('./InstagramStudio'),
  InstagramCampaigns: () => import('./InstagramCampaigns'),
  InstagramComments: () => import('./InstagramComments'),
  InstagramInsights: () => import('./InstagramInsights'),
  Landing: () => import('./Landing'),
  Login: () => import('./Login'),
  Signup: () => import('./Signup'),
  Terms: () => import('./Terms'),
  Privacy: () => import('./Privacy'),
  DataDeletion: () => import('./DataDeletion'),
  AcceptInvite: () => import('./AcceptInvite'),
};

// A deploy replaces the chunk files, so a tab still running the old version can't fetch
// a page it hasn't opened yet. Reload once to pick up the new version (not in a loop:
// if it fails again within a minute, Layout's PageErrorBoundary shows a Reload button).
window.addEventListener('vite:preloadError', (event) => {
  let last = 0;
  try { last = Number(sessionStorage.getItem('aw_chunk_reload')) || 0; } catch { /* storage off */ }
  if (Date.now() - last < 60000) return;
  try { sessionStorage.setItem('aw_chunk_reload', String(Date.now())); } catch { /* storage off */ }
  event.preventDefault();
  window.location.reload();
});

export const pages = Object.fromEntries(Object.entries(loaders).map(([name, load]) => [name, lazy(load)]));

const APP_PAGES = ['Dashboard', 'BusinessDna', 'GenerateArticle', 'ExistingArticles', 'ScheduledPosts', 'Campaigns',
  'SeoAutomation', 'PlanUsage', 'Settings', 'Workspaces', 'Members', 'Account'];
const INSTAGRAM_PAGES = ['InstagramAccounts', 'InstagramScheduler', 'InstagramProductImages', 'InstagramStudio',
  'InstagramCampaigns', 'InstagramComments', 'InstagramInsights'];

let warmed = false;
// Fetch the other app pages one by one while the browser is idle (no effect on the page
// being shown). Instagram pages only where they're shown; the Admin console only for admins.
export function preloadAppPages({ instagram = true, admin = false } = {}) {
  if (warmed) return;
  warmed = true;
  const queue = [...APP_PAGES, ...(instagram ? INSTAGRAM_PAGES : []), ...(admin ? ['Admin'] : [])];
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
  const next = () => {
    const name = queue.shift();
    if (!name) return;
    loaders[name]().catch(() => {}).finally(() => idle(next));
  };
  setTimeout(() => idle(next), 1500);
}
