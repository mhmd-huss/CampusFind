
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api.js";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  PackageSearch,
} from "lucide-react";

import {
  API_URL,
  getReports,
} from "../services/reportService.js";

const categories = [
  "All categories",
  "Electronics",
  "Accessories",
  "Personal Items",
  "Stationery",
  "Clothing",
  "Books",
  "Other",
];

// Convert database date into a readable date
function formatDate(value) {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Convert the stored image path into a complete URL
function getImageUrl(imagePath) {
  if (!imagePath) return null;

  const serverUrl = API_URL.replace(/\/api\/?$/, "");

  return `${serverUrl}${imagePath}`;
}

export default function Reports() {
  // Search and filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All categories");

  // Reports received from the backend
  const [reports, setReports] = useState([]);

  // Pagination information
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

  // Selected report for the details modal
  const [selectedReport, setSelectedReport] = useState(null);
  const navigate = useNavigate();

  // Claim form
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimMessage, setClaimMessage] = useState("");
  const [claimError, setClaimError] = useState("");
  const [claimSuccess, setClaimSuccess] = useState("");
  const [claimSubmitting, setClaimSubmitting] = useState(false);

  // Retrieve reports whenever search, filters or page changes
  useEffect(() => {
    const controller = new AbortController();

    async function fetchReports() {
      setLoading(true);
      setError("");

      try {
        const result = await getReports({
          search,
          type: typeFilter,
          category: categoryFilter,
          page,
          limit: 10,
          signal: controller.signal,
        });

        setReports(result.reports);
        setPagination(result.pagination);

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Error retrieving reports:", err);

          setError(err.message || "Could not load reports.");
          setReports([]);
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchReports();

    // Cancel the previous request when dependencies change
    return () => controller.abort();

  }, [search, typeFilter, categoryFilter, page]);

  async function handleClaimSubmit(event) {
  event.preventDefault();

  if (!selectedReport) return;

  const message = claimMessage.trim();

  if (!message) {
    setClaimError("Please explain why this item belongs to you.");
    return;
  }

  if (message.length > 1000) {
    setClaimError("Your message must be 1000 characters or less.");
    return;
  }

  try {
    setClaimSubmitting(true);
    setClaimError("");

    await apiFetch("/claims", {
      method: "POST",
      body: JSON.stringify({
        reportId: selectedReport.id,
        message,
      }),
    });

    setClaimSuccess(
      "Your claim has been submitted successfully and is awaiting administrator review."
    );

    setShowClaimForm(false);
    setClaimMessage("");

  } catch (error) {
    setClaimError(error.message || "Could not submit your claim.");
  } finally {
    setClaimSubmitting(false);
  }
}

  return (
    <div className="reports-page">

      {/* Page heading */}
      <div className="reports-heading">
        <div>
          <span className="eyebrow">CAMPUS COMMUNITY</span>
          <h1>Browse items</h1>
          <p>
            Find lost belongings or help someone recover theirs.
          </p>
        </div>

        <div className="reports-count">
          <PackageSearch size={19} />
          <span>{pagination.totalReports} reports</span>
        </div>
      </div>

      {/* Search and filters */}
      <div className="reports-toolbar">
        <div className="reports-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by item, description, or location..."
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

          <select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setPage(1);
            }}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Report results */}
      <div className="reports-results">

        <div className="results-label">
          <span>RECENT REPORTS</span>
          <span>{pagination.totalReports} results</span>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="reports-empty">
            <p>Loading reports...</p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="reports-empty">
            <PackageSearch size={34} />
            <h3>Something went wrong</h3>
            <p>{error}</p>
          </div>
        )}

        {/* Report cards */}
        {!loading && !error && reports.length > 0 && (
          <div className="reports-grid">

            {reports.map((report) => {
              const imageUrl = getImageUrl(report.image_path);

              return (
                <article
                  className="report-card"
                  key={report.id}
                  onClick={() => setSelectedReport(report)}
                >
                  <div className="report-image">

                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={report.title}
                      />
                    ) : (
                      <div className="report-image-placeholder">
                        <PackageSearch size={40} />
                      </div>
                    )}

                    <span
                      className={`report-type ${report.type.toLowerCase()}`}
                    >
                      {report.type}
                    </span>
                  </div>

                  <div className="report-card-content">
                    <div className="report-category">
                      {report.category}
                    </div>

                    <h3>{report.title}</h3>

                    <p>{report.description}</p>

                    <div className="report-meta">
                      <span>
                        <MapPin size={14} />
                        {report.location}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(report.date)}
                      </span>
                    </div>

                    <button
                      className="report-details-button"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedReport(report);
                      }}
                    >
                      View details
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </article>
              );
            })}

          </div>
        )}

        {/* Empty state */}
        {!loading && !error && reports.length === 0 && (
          <div className="reports-empty">
            <PackageSearch size={34} />
            <h3>No reports found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && pagination.totalPages > 0 && (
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

      </div>

      {/* Report details modal */}
      {selectedReport && (
        <div
          className="report-modal-backdrop"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="report-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedReport(null)}
              aria-label="Close details"
            >
              ×
            </button>

            {getImageUrl(selectedReport.image_path) && (
              <img
                src={getImageUrl(selectedReport.image_path)}
                alt={selectedReport.title}
              />
            )}

            <div className="report-modal-content">

              <span
                className={`report-type ${selectedReport.type.toLowerCase()}`}
              >
                {selectedReport.type}
              </span>

              <div className="report-category">
                {selectedReport.category}
              </div>

              <h2>{selectedReport.title}</h2>

              <p>{selectedReport.description}</p>

              <div className="modal-meta">
                <span>
                  <MapPin size={16} />
                  {selectedReport.location}
                </span>

                <span>
                  <CalendarDays size={16} />
                  {formatDate(selectedReport.date)}
                </span>
              </div>
{selectedReport.type === "Found" ? (
  <div className="claim-section">

    {!claimSuccess && !showClaimForm && (
      <button
        className="modal-action"
        onClick={() => {
          setShowClaimForm(true);
          setClaimError("");
        }}
      >
        Claim this item
      </button>
    )}

    {showClaimForm && !claimSuccess && (
      <form
        className="claim-form"
        onSubmit={handleClaimSubmit}
      >
        <label htmlFor="claim-message">
          Why do you believe this item belongs to you?
        </label>

        <textarea
          id="claim-message"
          value={claimMessage}
          onChange={(event) => setClaimMessage(event.target.value)}
          placeholder="Describe identifying details that can prove this item is yours..."
          rows={4}
          maxLength={1000}
          required
        />

        <small>{claimMessage.length}/1000 characters</small>

        {claimError && (
          <div className="form-error">{claimError}</div>
        )}

        <button
          type="submit"
          className="modal-action"
          disabled={claimSubmitting}
        >
          {claimSubmitting ? "Submitting..." : "Submit claim"}
        </button>

        <button
          type="button"
          className="modal-action"
          disabled={claimSubmitting}
          onClick={() => {
            setShowClaimForm(false);
            setClaimError("");
          }}
        >
          Cancel
        </button>
      </form>
    )}

    {claimSuccess && (
      <div className="form-success">
        {claimSuccess}
      </div>
    )}

    {claimError && !showClaimForm && (
      <div className="form-error">{claimError}</div>
    )}

  </div>
) : (
  <button
    className="modal-action"
    onClick={() => navigate("/report?type=Found")}
  >
    I found this item
  </button>
)}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
