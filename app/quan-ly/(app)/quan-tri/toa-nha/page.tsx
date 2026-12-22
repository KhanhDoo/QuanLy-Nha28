import Link from 'next/link';
import { getBuilding } from '@/lib/building';
import { BUILDING_AMENITIES, nearbyText } from '@/lib/building-shared';
import { Submit } from '@/app/components/submit';
import { Icon } from '@/app/components/icons';
import { Flash, Head } from '../../../_ui/bits';
import { saveBuilding } from '../../actions';

export const metadata = { title: 'Tòa nhà & trang chủ' };
export const dynamic = 'force-dynamic';

export default async function BuildingSettings({ searchParams }: { searchParams: { ok?: string; loi?: string } }) {
  const { building: b, photos, ready } = await getBuilding();
  if (!ready) {
    return (
      <main className="staff-body">
        <Head title="Tòa nhà & trang chủ" back="/quan-ly/tai-khoan" />
        <p className="error" role="alert">Cơ sở dữ liệu chưa có bảng tòa nhà. Chạy file <code>supabase/nang-cap.sql</code> trong Supabase → SQL Editor rồi tải lại trang.</p>
      </main>
    );
  }
  const zalo = b.zalo_url?.replace(/^https:\/\/zalo\.me\//, '') ?? '';
  return (
    <main className="staff-body">
      <Head title="Tòa nhà & trang chủ" back="/quan-ly/tai-khoan" action={<Link className="round" href="/" target="_blank" aria-label="Xem trang chủ"><Icon name="link" size={18} /></Link>} />
      <Flash {...searchParams} />

      <Link className="item card" href="/quan-ly/quan-tri/toa-nha/anh" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {photos[0] ? <img src={photos[0].url} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 10 }} /> : <span className="round" style={{ width: 64, height: 64, borderRadius: 10 }}><Icon name="image" /></span>}
        <span className="grow">
          <b>Ảnh tòa nhà</b>
          <div className="sub">{photos.length ? `${photos.length} ảnh · ảnh đầu tiên là ảnh bìa, các ảnh sau hiện ở mục Không gian` : 'Chưa có ảnh: thêm ảnh mặt tiền, sân thượng, khu giặt…'}</div>
        </span>
        <Icon name="chev" size={18} />
      </Link>

      <form action={saveBuilding} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label className="field">Tên<input className="input" name="name" maxLength={40} defaultValue={b.name} required /></label>
        <label className="field">Dòng dưới tên<input className="input" name="area_label" maxLength={80} defaultValue={b.area_label ?? ''} placeholder="Bình Trưng, TP. Thủ Đức" /></label>
        <label className="field">Giới thiệu (dưới ảnh bìa)
          <textarea className="input" name="description" rows={4} maxLength={600} defaultValue={b.description ?? ''}
            placeholder="Vài câu về tòa nhà: không gian, ánh sáng, phù hợp với ai… Nên dưới 3 câu." />
        </label>
        <label className="field">Địa chỉ (cuối trang)<input className="input" name="address" maxLength={160} defaultValue={b.address ?? ''} placeholder="28 Đường 39, Bình Trưng" /></label>

        <div className="field">Tiện ích tòa nhà
          <div className="checks">
            {BUILDING_AMENITIES.map((a) => (
              <label key={a.key}><input type="checkbox" name="amenities" value={a.key} defaultChecked={b.amenities.includes(a.key)} /><Icon name={a.icon} size={18} />{a.label}</label>
            ))}
          </div>
        </div>

        <label className="field">Link Google Maps (nút Chỉ đường và bản đồ)
          <input className="input" name="map_url" type="url" defaultValue={b.map_url ?? ''} placeholder="https://maps.app.goo.gl/…" />
          <span className="small muted" style={{ fontWeight: 400 }}>{b.map_lat != null ? `Đã có vị trí trên bản đồ (${b.map_lat.toFixed(5)}, ${b.map_lng!.toFixed(5)}).` : 'Chưa có vị trí: bản đồ chưa hiện ở trang chủ.'}</span>
        </label>
        <details>
          <summary className="small" style={{ cursor: 'pointer' }}>Nhập vĩ độ, kinh độ bằng tay</summary>
          <div className="form-grid" style={{ marginTop: 10 }}>
            <label className="field">Vĩ độ<input className="input" name="map_lat" inputMode="decimal" defaultValue={b.map_lat ?? ''} placeholder="10.78738" /></label>
            <label className="field">Kinh độ<input className="input" name="map_lng" inputMode="decimal" defaultValue={b.map_lng ?? ''} placeholder="106.77028" /></label>
          </div>
          <span className="small muted">Chỉ dùng khi link Maps không đọc được vị trí.</span>
        </details>

        <label className="field">Địa điểm gần đây (hiện ở trang phòng, mỗi dòng một địa điểm)
          <textarea className="input" name="nearby" rows={4} defaultValue={nearbyText(b.nearby)} placeholder={'Chợ Bình Trưng - 3 phút\nĐại học … - 10 phút\nTrung tâm Quận 1 - 20 phút'} />
          <span className="small muted" style={{ fontWeight: 400 }}>Trang phòng hiện tên 3 địa điểm đầu tiên. Phần thời gian sau dấu - được lưu lại nhưng chưa hiện cho khách.</span>
        </label>
        <label className="field">Zalo (số điện thoại hoặc link zalo.me)<input className="input" name="zalo" defaultValue={zalo} inputMode="tel" placeholder="0901234567" /></label>
        <Submit>Lưu</Submit>
      </form>
    </main>
  );
}
