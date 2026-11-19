import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, FileText } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";

// Sample data. Real data will come from the backend.
const initialReports = [
  {
    id: "RP-301",
    title: "Black leather wallet",
    type: "Lost",
    location: "Main Library",
    by: "Layla H.",
    date: "Nov 14, 2026",
    status: "Pending",
  },
  {
    id: "RP-302",
    title: "Silver water bottle",
    type: "Found",
    location: "University Cafeteria",
    by: "Omar D.",
    date: "Nov 14, 2026",
    status: "Pending",
  },
  {
    id: "RP-303",
    title: "Wireless headphones",
    type: "Found",
    location: "Engineering Building",
    by: "Rima S.",
    date: "Nov 15, 2026",
    status: "Pending",
  },
  {
    id: "RP-304",
    title: "Blue student ID holder",
    type: "Lost",
    location: "Engineering Building",
    by: "Karim A.",
    date: "Nov 15, 2026",
    status: "Pending",
  },
  {
    id: "RP-305",
    title: "Car keys",
    type: "Found",
    location: "Student Parking",
    by: "Nadine M.",
    date: "Nov 13, 2026",
    status: "Approved",
  },
  {
    id: "RP-306",
    title: "Laptop charger",
    type: "Lost",
    location: "Computer Lab",
    by: "Hadi J.",
    date: "Nov 12, 2026",
    status: "Approved",
  },
  {
    id: "RP-307",
    title: "Blue notebook",
    type: "Lost",
    location: "Lecture Hall 2",
    by: "Layla H.",
    date: "Nov 10, 2026",
    status: "Rejected",
  },
  {
    id: "RP-308",
    title: "Scientific calculator",
    type: "Found",
    location: "Room B204",
    by: "Omar D.",
    date: "Nov 11, 2026",
    status: "Approved",
  },
];

export default function ManageReports() {
  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [pendingAction, setPendingAction] = useState(null);

  const filteredReports = useMemo(() => {
    const searchText = search.toLowerCase();

    return reports.filter((report) => {
      const matchesSearch =
        report.title.toLowerCase().includes(searchText) ||
        report.id.toLowerCase().includes(searchText) ||
        report.by.toLowerCase().includes(searchText) ||
        report.location.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || report.status === statusFilter;

      const matchesType = typeFilter === "All" || report.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [reports, search, statusFilter, typeFilter]);

  function updateStatus(id, status) {
    setReports((previous) =>
      previous.map((report) =>
        report.id === id ? { ...report, status } : report,
      ),
    );
  }

  function confirmAction() {
    updateStatus(pendingAction.report.id, pendingAction.status);
    setPendingAction(null);
  }

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Manage reports</h1>
          <p>Review, approve, or reject reports submitted by students.</p>
        </div>

        <div className="reports-count">
          <FileText size={19} />
          <span>{filteredReports.length} reports</span>
        </div>
      </div>

      <p className="sample-note">
        Sample data. Status changes reset when you reload the page.
      </p>

      <div className="reports-toolbar">
        <div className="reports-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by item, ID, student, or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="reports-filters">
          <SlidersHorizontal size={17} />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="All">All reports</option>
            <option value="Lost">Lost items</option>
            <option value="Found">Found items</option>
          </select>
        </div>
      </div>

      <div className="results-label">
        <span>SUBMITTED REPORTS</span>
        <span>{filteredReports.length} results</span>
      </div>

      {filteredReports.length > 0 ? (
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
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td className="muted">{report.id}</td>
                  <td>
                    <strong>{report.title}</strong>
                  </td>
                  <td>
                    <StatusBadge status={report.type} />
                  </td>
                  <td>{report.location}</td>
                  <td>{report.by}</td>
                  <td className="muted">{report.date}</td>
                  <td>
                    <StatusBadge status={report.status} />
                  </td>
                  <td>
                    {report.status === "Pending" ? (
                      <div className="row-actions">
                        <button
                          className="row-button approve"
                          onClick={() =>
                            setPendingAction({ report, status: "Approved" })
                          }
                        >
                          Approve
                        </button>
                        <button
                          className="row-button reject"
                          onClick={() =>
                            setPendingAction({ report, status: "Rejected" })
                          }
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <button
                        className="row-button undo"
                        onClick={() => updateStatus(report.id, "Pending")}
                      >
                        Undo
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="reports-empty">
          <FileText size={34} />
          <h3>No reports found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      )}

      {pendingAction && (
        <div
          className="report-modal-backdrop"
          onClick={() => setPendingAction(null)}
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
              <strong>{pendingAction.report.title}</strong> (
              {pendingAction.report.id}) submitted by {pendingAction.report.by}.
              You can undo this later.
            </p>

            <div className="confirm-actions">
              <button
                className="confirm-cancel"
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </button>
              <button
                className={`confirm-submit ${
                  pendingAction.status === "Rejected" ? "reject" : ""
                }`}
                onClick={confirmAction}
              >
                {pendingAction.status === "Approved" ? "Approve" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
