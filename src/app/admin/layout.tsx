import type { Metadata } from 'next';
import { Shell } from '@/components/AdminShell';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default function L({ children }: { children: React.ReactNode }) { return <Shell>{children}</Shell>; }
