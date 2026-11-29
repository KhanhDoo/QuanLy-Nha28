export default function Loading() {
  return (
    <div className="shell" aria-busy="true" aria-label="Đang tải">
      <div className="skel" style={{ height: 220, borderRadius: 0 }} />
      <main className="shell-body" style={{ paddingTop: 20 }}>
        <div className="skel" style={{ height: 30, width: '60%' }} />
        <div className="skel" style={{ height: 18, width: '80%' }} />
        <div className="skel" style={{ height: 120 }} />
      </main>
    </div>
  );
}
