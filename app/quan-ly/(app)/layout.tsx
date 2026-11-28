import { requireStaff } from '@/lib/auth/server';

/** Mọi trang bên trong đều yêu cầu đã qua 2 bước đăng nhập quản lý. */
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  await requireStaff();
  return <>{children}</>;
}
