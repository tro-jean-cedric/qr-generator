function shortUa(ua) {
  if (!ua) return '—';
  return ua.length > 64 ? ua.slice(0, 64) + '…' : ua;
}

export default function ScansTable({ scans }) {
  if (!scans || scans.length === 0) {
    return (
      <div style={{ padding: '40px 24px', textAlign: 'center' }}>
        <p className="muted" style={{ margin: 0 }}>
          No scans yet. They’ll appear here as people open your code.
        </p>
      </div>
    );
  }

  return (
    <table className="table">
      <thead>
        <tr>
          <th>When</th>
          <th>Device</th>
          <th>Referrer</th>
          <th>IP</th>
        </tr>
      </thead>
      <tbody>
        {scans.map((s) => (
          <tr key={s.id}>
            <td style={{ whiteSpace: 'nowrap' }}>
              {new Date(s.createdAt).toLocaleString()}
            </td>
            <td className="muted">{shortUa(s.userAgent)}</td>
            <td className="muted truncate" style={{ maxWidth: 180 }}>
              {s.referrer || '—'}
            </td>
            <td className="muted">{s.ip || '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
