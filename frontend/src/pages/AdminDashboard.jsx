import { FileText, ClipboardCheck, Users, Sparkles } from "lucide-react";
import SectionHeading from "../components/SectionHeading.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

// Sample data. Real data will come from the backend.
const pendingReports = [
  {
    id: "RP-301",
    item: "Black leather wallet",
    type: "Lost",
    by: "Layla H.",
    date: "Nov 14, 2026",
  },
  {
    id: "RP-302",
    item: "Silver water bottle",
    type: "Found",
    by: "Omar D.",
    date: "Nov 14, 2026",
  },
  {
    id: "RP-303",
    item: "Wireless headphones",
    type: "Found",
    by: "Rima S.",
    date: "Nov 15, 2026",
  },
  {
    id: "RP-304",
    item: "Blue student ID holder",
    type: "Lost",
    by: "Karim A.",
    date: "Nov 15, 2026",
  },
];

const pendingClaims = [
  {
    id: "CL-101",
    item: "Black leather wallet",
    by: "Layla H.",
    date: "Nov 15, 2026",
  },
  {
    id: "CL-102",
    item: "Wireless headphones",
    by: "Nadine M.",
    date: "Nov 16, 2026",
  },
  {
    id: "CL-103",
    item: "Scientific calculator",
    by: "Hadi J.",
    date: "Nov 16, 2026",
  },
];

export default function AdminDashboard() {
  const stats = [
    {
      label: "Reports awaiting approval",
      value: pendingReports.length,
      icon: FileText,
    },
    {
      label: "Claims awaiting review",
      value: pendingClaims.length,
      icon: ClipboardCheck,
    },
    { label: "Registered users", value: 128, icon: Users },
    { label: "Matches found", value: 17, icon: Sparkles },
  ];

  return (
    <div className="dashboard-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h2>
            Admin overview<span className="greeting-dot">.</span>
          </h2>
          <p>Review reports and claims submitted by students.</p>
        </div>
      </div>

      <p className="sample-note">
        Sample data. Real figures will come from the backend.
      </p>

      <section
        className="stats-grid admin-stats"
        aria-label="Administration summary"
      >
        {stats.map(({ label, value, icon: Icon }) => (
          <article className="stat-item" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <Icon size={17} strokeWidth={1.7} />
            </div>
            <div className="stat-value">{String(value).padStart(2, "0")}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-section">
        <SectionHeading
          eyebrow="NEEDS YOUR ATTENTION"
          title="Reports awaiting approval"
        />
        <div className="activity-panel admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>ITEM</th>
                <th>TYPE</th>
                <th>SUBMITTED BY</th>
                <th>DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {pendingReports.map((report) => (
                <tr key={report.id}>
                  <td className="muted">{report.id}</td>
                  <td>
                    <strong>{report.item}</strong>
                  </td>
                  <td>
                    <StatusBadge status={report.type} />
                  </td>
                  <td>{report.by}</td>
                  <td className="muted">{report.date}</td>
                  <td>
                    <StatusBadge status="Pending" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-section">
        <SectionHeading
          eyebrow="OWNERSHIP REQUESTS"
          title="Claims awaiting review"
        />
        <div className="activity-panel admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>ITEM</th>
                <th>CLAIMANT</th>
                <th>DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {pendingClaims.map((claim) => (
                <tr key={claim.id}>
                  <td className="muted">{claim.id}</td>
                  <td>
                    <strong>{claim.item}</strong>
                  </td>
                  <td>{claim.by}</td>
                  <td className="muted">{claim.date}</td>
                  <td>
                    <StatusBadge status="Pending" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
