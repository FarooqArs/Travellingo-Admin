import { Routes, Route, Navigate } from 'react-router-dom';
import RequireAuth from './components/RequireAuth';
import AdminShell from './components/AdminShell';
import MobileBlock, { useIsMobile } from './components/MobileBlock';
import Login from './pages/Login';
import Placeholder from './pages/Placeholder';
import Overview from './pages/Overview';
import Users from './pages/Users';
import Reports from './pages/Reports';
import PublicItineraries from './pages/PublicItineraries';
import Support from './pages/Support';
import Places from './pages/Places';
import DataQuality from './pages/DataQuality';
import ProviderSync from './pages/ProviderSync';
import MapsRouting from './pages/MapsRouting';
import AIManagement from './pages/AIManagement';
import PromptVersions from './pages/PromptVersions';
import FeatureAnalytics from './pages/FeatureAnalytics';
import LiveModeOps from './pages/LiveModeOps';
import Subscriptions from './pages/Subscriptions';
import ApiCosts from './pages/ApiCosts';
import Announcements from './pages/Announcements';
import Delivery from './pages/Delivery';
import Health from './pages/Health';
import Settings from './pages/Settings';
import Staff from './pages/Staff';
import Audit from './pages/Audit';
import Privacy from './pages/Privacy';
import Attention from './pages/Attention';
import Kpis from './pages/Kpis';
import PrivateActivity from './pages/PrivateActivity';
import { ALL_ITEMS } from './nav';

// Pages with a real implementation (everything else gets a placeholder for now).
const PAGES = {
  '/dashboard/overview': Overview,
  '/dashboard/attention': Attention,
  '/dashboard/kpis': Kpis,
  '/private-activity': PrivateActivity,
  '/users': Users,
  '/moderation': Reports,
  '/public-itineraries': PublicItineraries,
  '/support': Support,
  '/places': Places,
  '/poi-quality': DataQuality,
  '/provider-sync': ProviderSync,
  '/maps-routing': MapsRouting,
  '/ai': AIManagement,
  '/ai-versions': PromptVersions,
  '/feature-analytics': FeatureAnalytics,
  '/live-mode': LiveModeOps,
  '/subscriptions': Subscriptions,
  '/api-costs': ApiCosts,
  '/announcements': Announcements,
  '/delivery': Delivery,
  '/health': Health,
  '/settings': Settings,
  '/staff': Staff,
  '/audit': Audit,
  '/privacy': Privacy,
};

// All admin pages live inside the AdminShell (sidebar + top bar). Each page
// currently renders a placeholder; real pages replace them one by one.
export default function App() {
  const isMobile = useIsMobile();
  if (isMobile) return <MobileBlock />;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <RequireAuth>
            <AdminShell />
          </RequireAuth>
        }
      >
        {ALL_ITEMS.map((it) => {
          const Page = PAGES[it.path];
          return (
            <Route
              key={it.path}
              path={it.path}
              element={
                Page ? <Page /> : <Placeholder title={it.label} group={it.group} icon={it.icon} />
              }
            />
          );
        })}
      </Route>

      <Route path="*" element={<Navigate to="/dashboard/overview" replace />} />
    </Routes>
  );
}
