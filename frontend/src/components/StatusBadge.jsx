export default function StatusBadge({ status }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><i/>{status}</span>;
}
