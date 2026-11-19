import { useState } from "react";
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

const sampleClaims = [
  {
    id: 1,
    item: "Black leather wallet",
    category: "Accessories",
    description:
      "A black leather wallet with a university ID inside. Found near the library entrance.",
    location: "Main Library",
    claimDate: "Nov 14, 2026",
    reportDate: "Nov 13, 2026",
    status: "Pending",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=700",
    message:
      "I believe this is my wallet. It contains my university ID and some personal cards.",
  },
  {
    id: 2,
    item: "Silver water bottle",
    category: "Personal Items",
    description:
      "Silver insulated water bottle found outside the engineering labs.",
    location: "Engineering Building",
    claimDate: "Nov 12, 2026",
    reportDate: "Nov 11, 2026",
    status: "Approved",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700",
    message:
      "This looks like my bottle. It has a small scratch near the bottom.",
    adminNote:
      "Your claim has been approved. Please contact the administration to arrange collection.",
  },
  {
    id: 3,
    item: "Wireless headphones",
    category: "Electronics",
    description: "Black wireless headphones found in a carrying case.",
    location: "University Cafeteria",
    claimDate: "Nov 10, 2026",
    reportDate: "Nov 9, 2026",
    status: "Rejected",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    message: "I think these are mine because I lost a similar pair last week.",
    adminNote:
      "The submitted ownership details did not match the item's identifying features.",
  },
];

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
  const [filter, setFilter] = useState("All");
  const [selectedClaim, setSelectedClaim] = useState(null);

  const filteredClaims = sampleClaims.filter((claim) => {
    return filter === "All" || claim.status === filter;
  });

  const counts = {
    All: sampleClaims.length,
    Pending: sampleClaims.filter((claim) => claim.status === "Pending").length,
    Approved: sampleClaims.filter((claim) => claim.status === "Approved")
      .length,
    Rejected: sampleClaims.filter((claim) => claim.status === "Rejected")
      .length,
  };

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
          <span>{sampleClaims.length} total claims</span>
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
                <img src={claim.image} alt={claim.item} />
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
                    Claimed {claim.claimDate}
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
              <img src={selectedClaim.image} alt={selectedClaim.item} />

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
                <strong>{selectedClaim.reportDate}</strong>
              </div>

              <div>
                <span>Claim submitted</span>
                <strong>{selectedClaim.claimDate}</strong>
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
