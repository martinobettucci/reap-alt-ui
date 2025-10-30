export interface NavRoute {
  label: string;
  path: string;
  exact?: boolean;
}

export const navRoutes: NavRoute[] = [
  { label: 'Dashboard', path: '/' },
  { label: 'Uploads', path: '/uploads' },
  { label: 'Projects', path: '/projects' },
  { label: 'Create', path: '/create' },
  { label: 'Presets & Settings', path: '/presets' }
];
