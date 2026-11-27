import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, ClipboardCheck, X } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import { apiFetch } from "../services/api.js";

const PAGE_SIZE = 10;

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ManageClaims() {
  const [claims, setClaims] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const selectedClaim = claims.find((claim) => claim.id === selectedId);

  useEffect(() => {
    // Wait 300 ms after the last change, so typing in the search box
    // doesn't send a request for every single letter.
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          search,
          status: statusFilter,
          page,
          limit: PAGE_SIZE,
        });

        const data = await apiFetch(`/claims?${params}`);

        setClaims(data.claims);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setLoadError("");
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search, statusFilter, page]);

  function openClaim(id) {
    setSelectedId(id);
    setNote("");
    setError("");
  }

  function closeClaim() {
    setSelectedId(null);
  }

  async function decide(status) {
    if (status === "Rejected" && !note.trim()) {
      setError("Please explain why this claim is being rejected.");
      return;
    }

    try {
      const data = await apiFetch(`/claims/${selectedId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ status, adminNote: note }),
      });

      setClaims((previous) =>
        previous.map((claim) =>
          claim.id === selectedId
            ? { ...claim, status: data.status, adminNote: data.adminNote }
            : claim,
        ),
      );
      closeClaim();
    } catch (err) {
      setError(err.message);
    }
  }

  async function reopenClaim() {
    try {
      await apiFetch(`/claims/${selectedId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Pending" }),
      });

      setClaims((previous) =>
        previous.map((claim) =>
          claim.id === selectedId
            ? { ...claim, status: "Pending", adminNote: null }
            : claim,
        ),
      );
      setNote("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function markHandedOver() {
    try {
      const data = await apiFetch(`/claims/${selectedId}/handover`, {
        method: "PATCH",
      });

      setClaims((previous) =>
        previous.map((claim) =>
          claim.id === selectedId
            ? { ...claim, returnedAt: data.returnedAt }
            : claim,
        ),
      );
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="reports-page">
        <p>Loading claims...</p>
      </div>
    );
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
          <span>{total} claims</span>
        </div>
      </div>

      <div className="reports-toolbar">
        <div className="reports-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by item or student..."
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
        </div>
      </div>

      <div className="results-label">
        <span>OWNERSHIP CLAIMS</span>
        <span>{total} results</span>
      </div>
      {loadError && <div className="form-error">{loadError}</div>}

      {claims.length > 0 ? (
        <>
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
                {claims.map((claim) => (
                  <tr key={claim.id}>
                    <td className="muted">CL-{claim.id}</td>
                    <td>
                      <strong>{claim.item}</strong>
                    </td>
                    <td>{claim.claimant}</td>
                    <td className="muted">{formatDate(claim.claimDate)}</td>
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
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="row-button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                className="row-button"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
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

            <span className="eyebrow">
              CLAIM REVIEW · CL-{selectedClaim.id}
            </span>
            <h2>{selectedClaim.item}</h2>
            <StatusBadge status={selectedClaim.status} />

            <div className="claim-detail-list">
              <div>
                <span>Claimant</span>
                <strong>{selectedClaim.claimant}</strong>
              </div>
              <div>
                <span>Claim submitted</span>
                <strong>{formatDate(selectedClaim.claimDate)}</strong>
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

                {selectedClaim.returnedAt && (
                  <div className="pending-note">
                    Handed over on {formatDate(selectedClaim.returnedAt)}.
                  </div>
                )}

                {!selectedClaim.returnedAt && (
                  <div className="confirm-actions">
                    <button className="confirm-cancel" onClick={reopenClaim}>
                      Reopen claim
                    </button>
                    {selectedClaim.status === "Approved" && (
                      <button
                        className="confirm-submit"
                        onClick={markHandedOver}
                      >
                        Mark as handed over
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
