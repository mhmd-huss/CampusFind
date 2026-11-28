import { useState, useEffect } from "react";
import {
  MapPin,
  CalendarDays,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  XCircle,
  ClipboardList,
  X,
} from "lucide-react";
import { apiFetch, getImageUrl } from "../services/api.js";

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const icons = {
    Pending: <Clock3 size={13} />,
    Approved: <CheckCircle2 size={13} />,
    Rejected: <XCircle size={13} />,
  };

  return (
    <span className={`claim-status ${status.toLowerCase()}`}>
      {icons[status]}
      {status}
    </span>
  );
}

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/claims/mine")
      .then((data) =>
        setClaims(
          data.claims.map((claim) => ({
            ...claim,
            imageUrl: getImageUrl(claim.imageUrl),
          })),
        ),
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const [filter, setFilter] = useState("All");
  const [selectedClaim, setSelectedClaim] = useState(null);

  const filteredClaims = claims.filter((claim) => {
    return filter === "All" || claim.status === filter;
  });

  const counts = {
    All: claims.length,
    Pending: claims.filter((claim) => claim.status === "Pending").length,
    Approved: claims.filter((claim) => claim.status === "Approved").length,
    Rejected: claims.filter((claim) => claim.status === "Rejected").length,
  };

  if (loading) {
    return (
      <div className="claims-page">
        <p>Loading your claims...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="claims-page">
        <div className="form-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="claims-page">
      <div className="claims-heading">
        <div>
          <span className="eyebrow">YOUR ACTIVITY</span>
          <h1>My claims</h1>
          <p>
            Keep track of the items you've requested to claim and follow their
            review status.
          </p>
        </div>

        <div className="claims-total">
          <ClipboardList size={19} />
          <span>{claims.length} total claims</span>
        </div>
      </div>

      <div className="claims-overview">
        <div className="claim-overview-item">
          <span className="overview-icon pending">
            <Clock3 size={18} />
          </span>
          <div>
            <strong>{counts.Pending}</strong>
            <span>Pending</span>
          </div>
        </div>

        <div className="claim-overview-item">
          <span className="overview-icon approved">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <strong>{counts.Approved}</strong>
            <span>Approved</span>
          </div>
        </div>

        <div className="claim-overview-item">
          <span className="overview-icon rejected">
            <XCircle size={18} />
          </span>
          <div>
            <strong>{counts.Rejected}</strong>
            <span>Rejected</span>
          </div>
        </div>
      </div>

      <div className="claims-toolbar">
        <div>
          <h2>Claim history</h2>
          <span>Review the status of your requests.</span>
        </div>

        <div className="claim-filters">
          {["All", "Pending", "Approved", "Rejected"].map((option) => (
            <button
              key={option}
              className={filter === option ? "active" : ""}
              onClick={() => setFilter(option)}
            >
              {option}
              <span>{counts[option]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="claims-list">
        {filteredClaims.length > 0 ? (
          filteredClaims.map((claim) => (
            <article className="claim-card" key={claim.id}>
              <div className="claim-image">
                {claim.imageUrl && (
                  <img src={claim.imageUrl} alt={claim.item} />
                )}
              </div>

              <div className="claim-content">
                <div className="claim-card-top">
                  <span className="claim-category">{claim.category}</span>
                  <StatusBadge status={claim.status} />
                </div>

                <h3>{claim.item}</h3>

                <p>{claim.description}</p>

                <div className="claim-meta">
                  <span>
                    <MapPin size={14} />
                    {claim.location}
                  </span>
                  <span>
                    <CalendarDays size={14} />
                    Claimed {formatDate(claim.claimDate)}
                  </span>
                </div>

                <div className="claim-card-footer">
                  <span
                    className={`claim-status-text ${claim.status.toLowerCase()}`}
                  >
                    {claim.status === "Pending" &&
                      "Waiting for administrator review"}
                    {claim.status === "Approved" &&
                      "Your claim has been approved"}
                    {claim.status === "Rejected" &&
                      "Your claim was not approved"}
                  </span>

                  <button
                    className="claim-details-button"
                    onClick={() => setSelectedClaim(claim)}
                  >
                    View details
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="claims-empty">
            <ClipboardList size={34} />
            <h3>No claims found</h3>
            <p>You don't have any claims with this status.</p>
          </div>
        )}
      </div>

      {selectedClaim && (
        <div
          className="claim-modal-backdrop"
          onClick={() => setSelectedClaim(null)}
        >
          <div
            className="claim-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="claim-modal-close"
              onClick={() => setSelectedClaim(null)}
              aria-label="Close details"
            >
              <X size={19} />
            </button>

            <span className="eyebrow">CLAIM DETAILS</span>
            <h2>{selectedClaim.item}</h2>

            <div className="claim-modal-item">
              {selectedClaim.imageUrl && (
                <img src={selectedClaim.imageUrl} alt={selectedClaim.item} />
              )}

              <div>
                <span className="claim-category">{selectedClaim.category}</span>
                <StatusBadge status={selectedClaim.status} />
                <p>{selectedClaim.description}</p>
              </div>
            </div>

            <div className="claim-detail-list">
              <div>
                <span>Location</span>
                <strong>{selectedClaim.location}</strong>
              </div>

              <div>
                <span>Report date</span>
                <strong>{formatDate(selectedClaim.reportDate)}</strong>
              </div>

              <div>
                <span>Claim submitted</span>
                <strong>{formatDate(selectedClaim.claimDate)}</strong>
              </div>
            </div>

            <div className="claim-message">
              <strong>Your claim message</strong>
              <p>{selectedClaim.message}</p>
            </div>

            {selectedClaim.adminNote && (
              <div
                className={`admin-note ${selectedClaim.status.toLowerCase()}`}
              >
                <strong>Administrator response</strong>
                <p>{selectedClaim.adminNote}</p>
              </div>
            )}

            {selectedClaim.status === "Pending" && (
              <div className="pending-note">
                <Clock3 size={16} />
                Your claim is waiting for an administrator to review it.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
