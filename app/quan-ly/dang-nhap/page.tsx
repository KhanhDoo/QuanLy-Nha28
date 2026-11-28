import type { Metadata } from 'next';
import { signInWithGoogle } from '../actions';

export const metadata: Metadata = { title: 'Đăng nhập quản lý' };

const MSG: Record<string, string> = {
  google: 'Không đăng nhập được với Google. Vui lòng thử lại.',
  email: 'Không gửi được email mã xác nhận. Kiểm tra RESEND_API_KEY và địa chỉ gửi (EMAIL_FROM); với địa chỉ thử onboarding@resend.dev, Resend chỉ gửi tới email của tài khoản Resend.',
  'cau-hinh': 'Thiếu cấu hình STAFF_CODE_SECRET (cần chuỗi ngẫu nhiên dài ít nhất 32 ký tự).',
  'he-thong': 'Hệ thống đang lỗi khi tạo mã xác nhận. Xem Vercel Logs để biết chi tiết.',
};

const GOOGLE_HINT: Record<string, string> = {
  flow_state_not_found: 'Phiên đăng nhập cũ đã dùng hoặc mở lại trang quay về. Bấm “Tiếp tục với Google” để làm lại từ đầu.',
  flow_state_expired: 'Quá lâu chưa hoàn tất đăng nhập Google. Bấm “Tiếp tục với Google” để làm lại.',
  bad_code_verifier: 'Trình duyệt không giữ được cookie đăng nhập (chế độ chặn cookie, hoặc mở bằng địa chỉ khác). Thử lại trên cùng một tab, tắt chặn cookie cho trang này.',
};

export default function Page({ searchParams }: { searchParams: { loi?: string; ma?: string; 'chi-tiet'?: string; 'het-phien'?: string } }) {
  const base = searchParams.loi ? MSG[searchParams.loi] : undefined;
  const hint = searchParams.loi === 'google' && searchParams.ma ? GOOGLE_HINT[searchParams.ma] ?? `Mã lỗi: ${searchParams.ma.slice(0, 40)}` : undefined;
  const err = base && hint ? `${base} ${hint}` : base;
  return (
    <main className="page" style={{ justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h1 className="h1" style={{ fontSize: 30 }}>Nhà 28</h1>
        <p className="muted" style={{ margin: 0 }}>Trang quản lý lịch xem phòng</p>
      </div>
      {searchParams['het-phien'] && <p className="error">Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.</p>}
      {err && <p className="error">{err}</p>}
      {searchParams.loi === 'email' && searchParams['chi-tiet'] && (
        <p className="note" style={{ wordBreak: 'break-word' }}>Resend trả lời: “{searchParams['chi-tiet'].slice(0, 240)}”</p>
      )}
      <form action={signInWithGoogle}>
        <button className="btn" type="submit">
          <GoogleMark /> Tiếp tục với Google
        </button>
      </form>
      <p className="note">
        Bạn sẽ đăng nhập trên trang của Google bằng mật khẩu Gmail (và xác minh 2 bước nếu đã bật). Sau đó nhập mã xác
        nhận gửi tới email. Chỉ email đã được chủ nhà cấp quyền mới vào được.
      </p>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 12h8" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
