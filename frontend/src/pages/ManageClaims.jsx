import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, ClipboardCheck, X } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";

const DEFAULT_APPROVAL =
  "Your claim has been approved. Please contact the administration to arrange collection.";

// Sample data. Real data will come from the backend.
const initialClaims = [
  {
    id: "CL-101",
    item: "Black leather wallet",
    category: "Accessories",
    location: "Main Library",
    claimant: "Layla H.",
    claimDate: "Nov 15, 2026",
    status: "Pending",
    message:
      "I believe this is my wallet. It contains my university ID and some personal cards.",
    adminNote: "",
  },
  {
    id: "CL-102",
    item: "Wireless headphones",
    category: "Electronics",
    location: "Engineering Building",
    claimant: "Nadine M.",
    claimDate: "Nov 16, 2026",
    status: "Pending",
    message: "These are mine. The case has a small sticker on the back.",
    adminNote: "",
  },
  {
    id: "CL-103",
    item: "Scientific calculator",
    category: "Study essentials",
    location: "Room B204",
    claimant: "Hadi J.",
    claimDate: "Nov 16, 2026",
    status: "Pending",
    message: "I left it after the exam. My initials are engraved on the back.",
    adminNote: "",
  },
  {
    id: "CL-104",
    item: "Silver water bottle",
    category: "Personal Items",
    location: "University Cafeteria",
    claimant: "Omar D.",
    claimDate: "Nov 12, 2026",
    status: "Approved",
    message:
      "This looks like my bottle. It has a small scratch near the bottom.",
    adminNote: DEFAULT_APPROVAL,
  },
  {
    id: "CL-105",
    item: "Blue notebook",
    category: "Stationery",
    location: "Lecture Hall 2",
    claimant: "Karim A.",
    claimDate: "Nov 11, 2026",
    status: "Rejected",
    message: "I think this is mine because I lost a similar notebook.",
    adminNote:
      "The submitted ownership details did not match the item's identifying features.",
  },
  {
    id: "CL-106",
    item: "Car keys",
    category: "Accessories",
    location: "Student Parking",
    claimant: "Rima S.",
    claimDate: "Nov 14, 2026",
    status: "Approved",
    message: "The keychain has a red tag with my car's plate number.",
    adminNote: DEFAULT_APPROVAL,
  },
];

export default function ManageClaims() {
  const [claims, setClaims] = useState(initialClaims);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const selectedClaim = claims.find((claim) => claim.id === selectedId);

  const filteredClaims = useMemo(() => {
    const searchText = search.toLowerCase();

    return claims.filter((claim) => {
      const matchesSearch =
        claim.item.toLowerCase().includes(searchText) ||
        claim.id.toLowerCase().includes(searchText) ||
        claim.claimant.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || claim.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [claims, search, statusFilter]);

  function openClaim(id) {
    setSelectedId(id);
    setNote("");
    setError("");
  }

  function closeClaim() {
    setSelectedId(null);
  }

  function decide(status) {
    if (status === "Rejected" && !note.trim()) {
      setError("Please explain why this claim is being rejected.");
      return;
    }

    const adminNote = note.trim() || DEFAULT_APPROVAL;

    setClaims((previous) =>
      previous.map((claim) =>
        claim.id === selectedId ? { ...claim, status, adminNote } : claim,
      ),
    );
    closeClaim();
  }

  function reopenClaim() {
    setClaims((previous) =>
      previous.map((claim) =>
        claim.id === selectedId
          ? { ...claim, status: "Pending", adminNote: "" }
          : claim,
      ),
    );
    setNote("");
    setError("");
  }

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Manage claims</h1>
          <p>Review ownership claims and respond to students.</p>
        </div>

        <div className="reports-count">
          <ClipboardCheck size={19} />
          <span>{filteredClaims.length} claims</span>
        </div>
      </div>

      <p className="sample-note">
        Sample data. Decisions reset when you reload the page.
      </p>

      <div className="reports-toolbar">
        <div className="reports-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by item, claim ID, or student..."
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
        </div>
      </div>

      <div className="results-label">
        <span>OWNERSHIP CLAIMS</span>
        <span>{filteredClaims.length} results</span>
      </div>

      {filteredClaims.length > 0 ? (
        <div className="activity-panel admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>ITEM</th>
                <th>CLAIMANT</th>
                <th>CLAIMED</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredClaims.map((claim) => (
                <tr key={claim.id}>
                  <td className="muted">{claim.id}</td>
                  <td>
                    <strong>{claim.item}</strong>
                  </td>
                  <td>{claim.claimant}</td>
                  <td className="muted">{claim.claimDate}</td>
                  <td>
                    <StatusBadge status={claim.status} />
                  </td>
                  <td>
                    <button
                      className={`row-button ${
                        claim.status === "Pending" ? "approve" : ""
                      }`}
                      onClick={() => openClaim(claim.id)}
                    >
                      {claim.status === "Pending" ? "Review" : "View"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="reports-empty">
          <ClipboardCheck size={34} />
          <h3>No claims found</h3>
          <p>Try changing your search or filter.</p>
        </div>
      )}

      {selectedClaim && (
        <div className="claim-modal-backdrop" onClick={closeClaim}>
          <div
            className="claim-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="claim-modal-close"
              onClick={closeClaim}
              aria-label="Close review"
            >
              <X size={19} />
            </button>

            <span className="eyebrow">CLAIM REVIEW · {selectedClaim.id}</span>
            <h2>{selectedClaim.item}</h2>
            <StatusBadge status={selectedClaim.status} />

            <div className="claim-detail-list">
              <div>
                <span>Claimant</span>
                <strong>{selectedClaim.claimant}</strong>
              </div>
              <div>
                <span>Claim submitted</span>
                <strong>{selectedClaim.claimDate}</strong>
              </div>
              <div>
                <span>Location</span>
                <strong>{selectedClaim.location}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{selectedClaim.category}</strong>
              </div>
            </div>

            <div className="claim-message">
              <strong>Claimant's message</strong>
              <p>{selectedClaim.message}</p>
            </div>

            {selectedClaim.status === "Pending" ? (
              <>
                <div className="form-field review-note">
                  <label htmlFor="review-note">Response to the student</label>
                  <textarea
                    id="review-note"
                    rows={4}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Required when rejecting. Optional when approving."
                    maxLength={500}
                  />
                  <small className="field-hint">
                    The student will see this on their My claims page.
                  </small>
                </div>

                {error && <div className="form-error">{error}</div>}

                <div className="confirm-actions">
                  <button
                    className="confirm-submit reject"
                    onClick={() => decide("Rejected")}
                  >
                    Reject
                  </button>
                  <button
                    className="confirm-submit"
                    onClick={() => decide("Approved")}
                  >
                    Approve
                  </button>
                </div>
              </>
            ) : (
              <>
                <div
                  className={`admin-note ${selectedClaim.status.toLowerCase()}`}
                >
                  <strong>Administrator response</strong>
                  <p>{selectedClaim.adminNote}</p>
                </div>

                <div className="confirm-actions">
                  <button className="confirm-cancel" onClick={reopenClaim}>
                    Reopen claim
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
