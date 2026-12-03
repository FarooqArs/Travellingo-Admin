// Admin navigation — the 7 workflow groups from the Admin v2 spec (§2).
// Each item lists the staff roles that may see it (owner always sees everything).
// Server-side RBAC is the real gate; this just hides what a role can't use.
import {
  LayoutDashboard,
  BellRing,
  Gauge,
  Users,
  Flag,
  LifeBuoy,
  Map,
  Lock,
  MapPin,
  BadgeCheck,
  RefreshCw,
  Route,
  Sparkles,
  GitBranch,
  BarChart3,
  Radio,
  CreditCard,
  Coins,
  Handshake,
  Megaphone,
  Send,
  Activity,
  Settings,
  ShieldCheck,
  ScrollText,
  FileLock2,
} from 'lucide-react';

export const NAV = [
  {
    group: 'Dashboard',
    items: [
      { label: 'Overview', path: '/dashboard/overview', icon: LayoutDashboard, roles: ['owner', 'admin', 'moderator', 'support'] },
      { label: 'Needs Attention', path: '/dashboard/attention', icon: BellRing, roles: ['owner', 'admin', 'moderator'] },
      { label: 'Business & System KPIs', path: '/dashboard/kpis', icon: Gauge, roles: ['owner', 'admin'] },
    ],
  },
  {
    group: 'Users & Community',
    items: [
      { label: 'Users', path: '/users', icon: Users, roles: ['owner', 'admin', 'support'] },
      { label: 'Reports & Moderation', path: '/moderation', icon: Flag, roles: ['owner', 'admin', 'moderator'] },
      { label: 'Feedback & Support', path: '/support', icon: LifeBuoy, roles: ['owner', 'admin', 'support'] },
      { label: 'Public Itineraries', path: '/public-itineraries', icon: Map, roles: ['owner', 'admin', 'moderator'] },
      { label: 'Private Activity', path: '/private-activity', icon: Lock, roles: ['owner'], restricted: true },
    ],
  },
  {
    group: 'Travel Data',
    items: [
      { label: 'Places & Destinations', path: '/places', icon: MapPin, roles: ['owner', 'admin'] },
      { label: 'POI Data Quality', path: '/poi-quality', icon: BadgeCheck, roles: ['owner', 'admin'] },
      { label: 'Provider Sync', path: '/provider-sync', icon: RefreshCw, roles: ['owner', 'admin'] },
      { label: 'Maps & Routing', path: '/maps-routing', icon: Route, roles: ['owner', 'admin'] },
    ],
  },
  {
    group: 'AI & Features',
    items: [
      { label: 'AI Management', path: '/ai', icon: Sparkles, roles: ['owner', 'admin'] },
      { label: 'Prompt & Model Versions', path: '/ai-versions', icon: GitBranch, roles: ['owner', 'admin'] },
      { label: 'Feature Analytics', path: '/feature-analytics', icon: BarChart3, roles: ['owner', 'admin', 'moderator'] },
      { label: 'Live Mode Operations', path: '/live-mode', icon: Radio, roles: ['owner', 'admin'], soon: true },
    ],
  },
  {
    group: 'Business',
    items: [
      { label: 'Subscriptions & Earnings', path: '/subscriptions', icon: CreditCard, roles: ['owner', 'admin'] },
      { label: 'API Costs & Unit Economics', path: '/api-costs', icon: Coins, roles: ['owner', 'admin'] },
      { label: 'Partners', path: '/partners', icon: Handshake, roles: ['owner'], soon: true },
    ],
  },
  {
    group: 'Communication',
    items: [
      { label: 'Announcements', path: '/announcements', icon: Megaphone, roles: ['owner', 'admin'] },
      { label: 'Push / Email Delivery', path: '/delivery', icon: Send, roles: ['owner', 'admin'] },
    ],
  },
  {
    group: 'System',
    items: [
      { label: 'Health & Integrations', path: '/health', icon: Activity, roles: ['owner', 'admin'] },
      { label: 'Feature Flags & Settings', path: '/settings', icon: Settings, roles: ['owner'] },
      { label: 'Staff Roles', path: '/staff', icon: ShieldCheck, roles: ['owner'] },
      { label: 'Audit Log', path: '/audit', icon: ScrollText, roles: ['owner', 'admin'] },
      { label: 'Privacy Requests', path: '/privacy', icon: FileLock2, roles: ['owner'] },
    ],
  },
];

// Flat list of every item (with its group), for routing + title lookup.
export const ALL_ITEMS = NAV.flatMap((g) => g.items.map((it) => ({ ...it, group: g.group })));

export const canSee = (item, role) => role === 'owner' || item.roles.includes(role);

// Groups (and their items) visible to a given role.
export const visibleNav = (role) =>
  NAV.map((g) => ({ ...g, items: g.items.filter((it) => canSee(it, role)) })).filter(
    (g) => g.items.length > 0
  );
