export function PermFields({ v, rooms, assigned }: { v?: { can_manage_bookings: boolean; can_edit_availability: boolean; can_mark_rented: boolean }; rooms: { id: string; name: string }[]; assigned?: Set<string> }) {
  return (
    <>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <legend className="small" style={{ fontWeight: 700, marginBottom: 6 }}>Quyền</legend>
        <label className="check"><input type="checkbox" name="can_manage_bookings" defaultChecked={v?.can_manage_bookings ?? true} />Đặt giúp, huỷ lịch</label>
        <label className="check"><input type="checkbox" name="can_edit_availability" defaultChecked={v?.can_edit_availability ?? true} />Sửa lịch rảnh</label>
        <label className="check"><input type="checkbox" name="can_mark_rented" defaultChecked={v?.can_mark_rented ?? false} />Đổi trạng thái phòng, đánh dấu đã thuê, bật/tắt đường dẫn (ghi nhật ký)</label>
      </fieldset>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="small" style={{ fontWeight: 700, marginBottom: 6 }}>Phòng được giao</legend>
        <div className="checks">
          {rooms.map((r) => <label key={r.id}><input type="checkbox" name="rooms" value={r.id} defaultChecked={assigned?.has(r.id)} />{r.name}</label>)}
        </div>
      </fieldset>
    </>
  );
}
