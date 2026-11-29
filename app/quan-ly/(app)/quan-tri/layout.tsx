import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth/server';
import { allowed } from '@/lib/staff/scope';

/** Tab Quản trị chỉ dành cho chủ nhà (QL-01). */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireStaff();
  if (!allowed(ctx, 'admin')) redirect('/quan-ly?loi=FORBIDDEN');
  return <>{children}</>;
}
