import { route, type VirtualRouteNode } from '@tanstack/virtual-file-routes';

// Add or replace routes here, e.g. `route('/faq', 'faq.tsx')` from '@tanstack/virtual-file-routes'.
export const routes: VirtualRouteNode[] = [
  // Madar: device compare page (components/page/MadarComparePage.tsx).
  route('/compare', 'compare.tsx'),
];
