
import { useEffect, useState } from "react";

import {
  Search,
  SlidersHorizontal,
  FileText,
} from "lucide-react";

import StatusBadge from "../components/StatusBadge.jsx";

import {
  getAdminReports,
  approveReport,
  rejectReport,
} from "../services/adminReportService.js";


// Format database date
function formatDate(value) {
  if (!value) return "";

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}


export default function ManageReports() {

  // Reports received from MySQL
  const [reports, setReports] = useState([]);

  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // Pagination
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 10,
    totalReports: 0,
    totalPages: 0,
  });

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Confirmation dialog
  const [pendingAction, setPendingAction] = useState(null);

  // Prevent duplicate approval/rejection clicks
  const [actionLoading, setActionLoading] = useState(false);

  // Trigger a fresh request after an action succeeds
  const [refreshVersion, setRefreshVersion] = useState(0);


  // Retrieve reports from the backend
  useEffect(() => {

    const controller = new AbortController();

    async function loadReports() {

      setLoading(true);
      setError("");

      try {

        const result = await getAdminReports({
          search,
          status: statusFilter,
          type: typeFilter,
          page,
          limit: 10,
          signal: controller.signal,
        });

        setReports(result.reports);
        setPagination(result.pagination);

      } catch (err) {

        if (err.name !== "AbortError") {
          console.error("Manage reports error:", err);

          setError(err.message || "Could not retrieve reports.");
          setReports([]);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    loadReports();

    return () => controller.abort();

  }, [search, statusFilter, typeFilter, page, refreshVersion]);


  // Ask for confirmation before changing a report status
  async function confirmAction() {

    if (!pendingAction || actionLoading) return;

    try {

      setActionLoading(true);
      setError("");

      const { report, status } = pendingAction;

      if (status === "Approved") {
        await approveReport(report.id);
      } else {
        await rejectReport(report.id);
      }

      // Close confirmation dialog
      setPendingAction(null);

      // Retrieve updated reports from MySQL
      setRefreshVersion((previous) => previous + 1);

    } catch (err) {

      console.error("Report status update error:", err);

      setError(err.message || "Could not update report status.");

    } finally {

      setActionLoading(false);

    }
  }


  return (
    <div className="reports-page">

      {/* Page heading */}
      <div className="reports-heading">

        <div>
          <span className="eyebrow">ADMINISTRATION</span>

          <h1>Manage reports</h1>

          <p>
            Review, approve, or reject reports submitted by students.
          </p>
        </div>

        <div className="reports-count">
          <FileText size={19} />
          <span>{pagination.totalReports} reports</span>
        </div>

      </div>


      {/* Search and filters */}
      <div className="reports-toolbar">

        <div className="reports-search">

          <Search size={19} />

          <input
            type="text"
            placeholder="Search by item, ID, student, or location..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

        </div>


        <div className="reports-filters">

          <SlidersHorizontal size={17} />

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>


          <select
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="All">All reports</option>
            <option value="Lost">Lost items</option>
            <option value="Found">Found items</option>
          </select>

        </div>

      </div>


      {/* Results heading */}
      <div className="results-label">
        <span>SUBMITTED REPORTS</span>
        <span>{pagination.totalReports} results</span>
      </div>


      {/* Error message */}
      {error && (
        <div className="form-error">
          {error}
        </div>
      )}


      {/* Loading */}
      {loading && (
        <div className="reports-empty">
          <p>Loading reports...</p>
        </div>
      )}


      {/* Reports table */}
      {!loading && !error && reports.length > 0 && (

        <div className="activity-panel admin-table-wrap">

          <table className="admin-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>ITEM</th>
                <th>TYPE</th>
                <th>LOCATION</th>
                <th>SUBMITTED BY</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>


            <tbody>

              {reports.map((report) => (

                <tr key={report.id}>

                  <td className="muted">
                    {report.id}
                  </td>

                  <td>
                    <strong>{report.title}</strong>
                  </td>

                  <td>
                    <StatusBadge status={report.type} />
                  </td>

                  <td>{report.location}</td>

                  <td>
                    {report.submittedBy ||
                      `${report.first_name || ""} ${report.last_name || ""}`.trim()}
                  </td>

                  <td className="muted">
                    {formatDate(report.date)}
                  </td>

                  <td>
                    <StatusBadge status={report.status} />
                  </td>

                  <td>

                    {report.status === "Pending" ? (

                      <div className="row-actions">

                        <button
                          className="row-button approve"
                          disabled={actionLoading}
                          onClick={() =>
                            setPendingAction({
                              report,
                              status: "Approved",
                            })
                          }
                        >
                          Approve
                        </button>

                        <button
                          className="row-button reject"
                          disabled={actionLoading}
                          onClick={() =>
                            setPendingAction({
                              report,
                              status: "Rejected",
                            })
                          }
                        >
                          Reject
                        </button>

                      </div>

                    ) : (

                      <span className="muted">
                        No actions available
                      </span>

                    )}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}


      {/* Empty state */}
      {!loading && !error && reports.length === 0 && (

        <div className="reports-empty">

          <FileText size={34} />

          <h3>No reports found</h3>

          <p>
            Try changing your search or filters.
          </p>

        </div>

      )}


      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (

        <div className="reports-pagination">

          <button
            className="report-details-button"
            disabled={page <= 1}
            onClick={() => setPage((previous) => previous - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <button
            className="report-details-button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
          </button>

        </div>

      )}


      {/* Confirmation modal */}
      {pendingAction && (

        <div
          className="report-modal-backdrop"
          onClick={() => {
            if (!actionLoading) setPendingAction(null);
          }}
        >

          <div
            className="confirm-dialog"
            onClick={(event) => event.stopPropagation()}
          >

            <h3>
              {pendingAction.status === "Approved"
                ? "Approve this report?"
                : "Reject this report?"}
            </h3>


            <p>
              <strong>{pendingAction.report.title}</strong>

              {" "} (Report #{pendingAction.report.id}) submitted by{" "}

              {pendingAction.report.submittedBy ||
                `${pendingAction.report.first_name || ""} ${pendingAction.report.last_name || ""}`.trim()}.
            </p>


            <div className="confirm-actions">

              <button
                className="confirm-cancel"
                disabled={actionLoading}
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </button>


              <button
                className={`confirm-submit ${
                  pendingAction.status === "Rejected" ? "reject" : ""
                }`}
                disabled={actionLoading}
                onClick={confirmAction}
              >
                {actionLoading
                  ? "Saving..."
                  : pendingAction.status === "Approved"
                    ? "Approve"
                    : "Reject"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}
