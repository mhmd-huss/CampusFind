
import { useEffect, useState } from "react";

import {
  FileText,
  ClipboardCheck,
  Users,
  Sparkles,
  PackageCheck,
} from "lucide-react";

import SectionHeading from "../components/SectionHeading.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

import { getAdminDashboard } from "../services/dashboardService.js";

export default function AdminDashboard() {

  // Data received from the backend
  const [data, setData] = useState({
    stats: {
      pendingReports: 0,
      pendingClaims: 0,
      registeredUsers: 0,
      totalMatches: 0,
      returnedItems: 0,
    },
    pendingReports: [],
    pendingClaims: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Retrieve administrator dashboard information
  useEffect(() => {

    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const result = await getAdminDashboard({
          signal: controller.signal,
        });

        setData(result);

      } catch (err) {

        if (err.name !== "AbortError") {
          console.error("Admin dashboard error:", err);

          setError(
            err.message || "Could not load administrator dashboard."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    loadDashboard();

    return () => controller.abort();

  }, []);


  // Dashboard statistics
  const stats = [
    {
      label: "Reports awaiting approval",
      value: data.stats.pendingReports,
      icon: FileText,
    },
    {
      label: "Claims awaiting review",
      value: data.stats.pendingClaims,
      icon: ClipboardCheck,
    },
    {
      label: "Registered users",
      value: data.stats.registeredUsers,
      icon: Users,
    },
    {
      label: "Matches found",
      value: data.stats.totalMatches,
      icon: Sparkles,
    },
    {
      label: "Items returned",
      value: data.stats.returnedItems,
      icon: PackageCheck,
    },
  ];


  return (
    <div className="dashboard-page">

      {/* Page heading */}
      <div className="page-intro">

        <div>
          <span className="eyebrow">ADMINISTRATION</span>

          <h2>
            Admin overview<span className="greeting-dot">.</span>
          </h2>

          <p>
            Review reports and claims submitted by students.
          </p>
        </div>

      </div>


      {/* Loading */}
      {loading && (
        <p>Loading administrator dashboard...</p>
      )}


      {/* Error */}
      {!loading && error && (
        <div className="form-error">
          {error}
        </div>
      )}


      {/* Dashboard content */}
      {!loading && !error && (

        <>

          {/* Statistics */}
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

                <div className="stat-value">
                  {String(value).padStart(2, "0")}
                </div>

              </article>

            ))}

          </section>


          {/* Pending reports */}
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

                  {data.pendingReports.length > 0 ? (

                    data.pendingReports.map((report) => (

                      <tr key={report.id}>

                        <td className="muted">
                          {report.id}
                        </td>

                        <td>
                          <strong>{report.item}</strong>
                        </td>

                        <td>
                          <StatusBadge status={report.type} />
                        </td>

                        <td>{report.submittedBy}</td>

                        <td className="muted">
                          {report.date}
                        </td>

                        <td>
                          <StatusBadge status={report.status} />
                        </td>

                      </tr>

                    ))

                  ) : (

                    <tr>
                      <td colSpan="6">
                        No reports awaiting approval.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </section>


          {/* Pending claims */}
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

                  {data.pendingClaims.length > 0 ? (

                    data.pendingClaims.map((claim) => (

                      <tr key={claim.id}>

                        <td className="muted">
                          {claim.id}
                        </td>

                        <td>
                          <strong>{claim.item}</strong>
                        </td>

                        <td>{claim.claimant}</td>

                        <td className="muted">
                          {claim.date}
                        </td>

                        <td>
                          <StatusBadge status={claim.status} />
                        </td>

                      </tr>

                    ))

                  ) : (

                    <tr>
                      <td colSpan="5">
                        No claims awaiting review.
                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </section>

        </>

      )}

    </div>
  );
}
