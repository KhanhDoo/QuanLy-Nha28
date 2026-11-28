import Link from 'next/link';

export const metadata = { title: 'Không có quyền' };

export default function Page() {
  return (
    <main className="page" style={{ justifyContent: 'center' }}>
      <h1 className="h1">Email này chưa được cấp quyền</h1>
      <p className="muted" style={{ margin: 0 }}>
        Trang quản lý chỉ dành cho chủ nhà và quản lý được cấp quyền. Nhờ chủ nhà thêm email Gmail của bạn trong mục Quản
        trị → Nhân sự &amp; quyền, rồi đăng nhập lại.
      </p>
      <Link className="btn" href="/quan-ly/dang-nhap">Đăng nhập bằng tài khoản khác</Link>
    </main>
  );
}
