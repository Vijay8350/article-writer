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
