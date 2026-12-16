import { createFileRoute } from '@tanstack/react-router';
import { MadarComparePage } from '../components/page/MadarComparePage';

/** Madar's device compare page: the shopper's compare list side by side (client only). */
export const Route = createFileRoute('/{-$locale}/compare')({
  head: () => ({ meta: [{ title: 'مقارنة الأجهزة' }, { name: 'robots', content: 'noindex' }] }),
  component: MadarComparePage,
});
