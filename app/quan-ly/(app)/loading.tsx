export default function Loading() {
  return (
    <main className="staff-body" aria-busy="true" aria-label="Đang tải">
      <div className="skel" style={{ height: 32, width: '45%' }} />
      <div className="skel" style={{ height: 18, width: '70%' }} />
      {[0, 1, 2].map((i) => <div key={i} className="skel" style={{ height: 72 }} />)}
    </main>
  );
}
