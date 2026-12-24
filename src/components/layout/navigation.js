import { ChartNoAxesColumn, FileText, History, Images, LibraryBig, Link2, Proportions, Send, Settings, Upload } from 'lucide-react';

export const NAVIGATION = [
  { to: '/', label: 'Dashboard', icon: ChartNoAxesColumn, end: true },
  { to: '/media', label: 'Media Library', icon: Images },
  { to: '/upload', label: 'Upload Media', icon: Upload },
  { to: '/templates', label: 'Templates', icon: FileText },
  { to: '/thumbnails', label: 'Thumbnail Manager', icon: Proportions },
  { to: '/publish', label: 'Publish Media', icon: Send },
  { to: '/library', label: 'Platform Library', icon: LibraryBig },
  { to: '/accounts', label: 'Social Accounts', icon: Link2 },
  { to: '/history', label: 'Publishing History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];
