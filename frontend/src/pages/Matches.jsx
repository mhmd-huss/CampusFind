
import { useEffect, useState } from "react";

import {
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  Clock3,
  X,
} from "lucide-react";

import { getMatches } from "../services/matchService.js";
import { API_URL } from "../services/reportService.js";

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

// Convert image path into a complete image URL
function getImageUrl(imagePath) {
  if (!imagePath) return null;

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const serverUrl = API_URL.replace(/\/api\/?$/, "");

  return `${serverUrl}${
    imagePath.startsWith("/") ? "" : "/"
  }${imagePath}`;
}

// Convert the backend response into our frontend structure
function mapMatch(match) {
  const score = Number(match.score);

  const reasons = Array.isArray(match.reasons)
    ? match.reasons
    : String(match.reasons || "")
        .split(";")
        .map((reason) => reason.trim())
        .filter(Boolean);

  return {
    id: match.match_id,
    score,

    // The matching algorithm accepts scores of 50 or higher.
    confidence: score >= 80 ? "High" : "Medium",

    reasons,

    lost: {
      id: match.lost_report_id,
      title: match.lost_title,
      category: match.lost_category,
      description: match.lost_description,
      location: match.lost_location,
      date: match.lost_date,
      image: getImageUrl(match.lost_image),
    },

    found: {
      id: match.found_report_id,
      title: match.found_title,
      category: match.found_category,
      description: match.found_description,
      location: match.found_location,
      date: match.found_date,
      image: getImageUrl(match.found_image),
    },
  };
}


// Display one report inside the comparison card
function MatchReport({ report, type }) {
  return (
    <div className="match-report">

      <div className="match-report-image">

        {report.image ? (
          <img src={report.image} alt={report.title} />
        ) : (
          <div className="match-image-placeholder">
            <Sparkles size={30} />
          </div>
        )}

        <span className={`match-report-label ${type.toLowerCase()}`}>
          {type}
        </span>

      </div>

      <div className="match-report-content">

        <span className="match-category">
          {report.category}
        </span>

        <h3>{report.title}</h3>

        <p>{report.description}</p>

        <div className="match-report-meta">

          <span>
            <MapPin size={14} />
            {report.location}
          </span>

          <span>
            <CalendarDays size={14} />
            {formatDate(report.date)}
          </span>

        </div>

      </div>
    </div>
  );
}


export default function Matches() {

  // Confidence filter
  const [filter, setFilter] = useState("All");

  // Matches received from backend
  const [matches, setMatches] = useState([]);

  // Pagination
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 10,
    totalMatches: 0,
    totalPages: 0,
  });

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Selected match for modal
  const [selectedMatch, setSelectedMatch] = useState(null);


  // Retrieve matches from backend
  useEffect(() => {

    const controller = new AbortController();

    async function fetchMatches() {

      setLoading(true);
      setError("");

      try {

        const result = await getMatches({
          page,
          limit: 10,
          signal: controller.signal,
        });

        // Transform database records into frontend objects
        const formattedMatches = result.matches.map(mapMatch);

        setMatches(formattedMatches);
        setPagination(result.pagination);

      } catch (err) {

        if (err.name !== "AbortError") {
          console.error("Get matches error:", err);

          setError(
            err.message || "Could not retrieve potential matches."
          );

          setMatches([]);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }
    }

    fetchMatches();

    // Cancel outdated requests
    return () => controller.abort();

  }, [page]);


  // Filter matches by confidence
  const filteredMatches = matches.filter((match) => {

    if (filter === "All") return true;

    return match.confidence === filter;

  });


  return (
    <div className="matches-page">

      {/* Heading */}
      <div className="matches-heading">

        <div>
          <span className="eyebrow">SMART MATCHING</span>

          <h1>Potential matches</h1>

          <p>
            Possible connections between lost and found item reports.
            Review the details to see if an item could be yours.
          </p>
        </div>

        <div className="matching-indicator">
          <Sparkles size={18} />
          <span>Automatic matching</span>
        </div>

      </div>


      {/* Explanation */}
      <div className="matches-intro">

        <div className="matches-intro-icon">
          <Sparkles size={20} />
        </div>

        <div>
          <strong>How matching works</strong>

          <p>
            Reports are compared using category, description keywords,
            color, location, and date. The score represents similarity
            and does not confirm that two items are identical.
          </p>
        </div>

      </div>


      {/* Toolbar */}
      <div className="matches-toolbar">

        <div>
          <h2>Suggested connections</h2>

          <span>
            {pagination.totalMatches} possible matches
          </span>
        </div>

        <div className="match-filters">

          {["All", "High", "Medium"].map((option) => (

            <button
              key={option}
              className={filter === option ? "active" : ""}
              onClick={() => setFilter(option)}
            >
              {option === "All"
                ? "All matches"
                : `${option} confidence`}
            </button>

          ))}

        </div>

      </div>


      {/* Matches list */}
      <div className="matches-list">

        {/* Loading */}
        {loading && (
          <div className="matches-empty">
            <p>Loading potential matches...</p>
          </div>
        )}


        {/* Error */}
        {!loading && error && (
          <div className="matches-empty">
            <Clock3 size={32} />

            <h3>Something went wrong</h3>

            <p>{error}</p>
          </div>
        )}


        {/* Matches */}
        {!loading && !error && filteredMatches.length > 0 && (

          filteredMatches.map((match) => (

            <article className="match-card" key={match.id}>

              <div className="match-card-top">

                <div className="match-score">
                  <span className="match-score-number">
                    {match.score}%
                  </span>

                  <span className="match-score-label">
                    MATCH
                  </span>
                </div>

                <div className="match-score-info">

                  <span
                    className={`confidence-tag ${match.confidence.toLowerCase()}`}
                  >
                    <CheckCircle2 size={14} />
                    {match.confidence} confidence
                  </span>

                  <span className="match-score-caption">
                    Potential connection
                  </span>

                </div>

              </div>


              {/* Compare Lost and Found reports */}
              <div className="match-comparison">

                <MatchReport report={match.lost} type="Lost" />

                <div className="match-connector">

                  <span>
                    <Sparkles size={17} />
                  </span>

                  <div />

                  <small>Possible match</small>

                  <div />

                </div>

                <MatchReport report={match.found} type="Found" />

              </div>


              {/* Matching reasons */}
              <div className="match-card-bottom">

                <div className="match-reasons">

                  <span className="reasons-title">
                    WHY IT MATCHES
                  </span>

                  <div className="reason-list">

                    {match.reasons.map((reason, index) => (

                      <span key={`${match.id}-${index}`}>
                        <CheckCircle2 size={13} />
                        {reason}
                      </span>

                    ))}

                  </div>

                </div>

                <button
                  className="match-details-button"
                  onClick={() => setSelectedMatch(match)}
                >
                  Compare reports
                  <ArrowUpRight size={16} />
                </button>

              </div>

            </article>

          ))

        )}


        {/* No matches */}
        {!loading && !error && filteredMatches.length === 0 && (

          <div className="matches-empty">

            <Clock3 size={32} />

            <h3>
              {matches.length === 0
                ? "No potential matches yet"
                : "No matches in this category"}
            </h3>

            <p>
              {matches.length === 0
                ? "We'll show potential matches when suitable lost and found reports are approved."
                : "Try selecting another confidence filter."}
            </p>

          </div>

        )}

      </div>


      {/* Pagination */}
      {!loading && !error && pagination.totalPages > 1 && (

        <div className="matches-pagination">

          <button
            className="match-details-button"
            disabled={page <= 1}
            onClick={() => setPage((previous) => previous - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <button
            className="match-details-button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
          </button>

        </div>

      )}


      {/* Comparison modal */}
      {selectedMatch && (

        <div
          className="match-modal-backdrop"
          onClick={() => setSelectedMatch(null)}
        >

          <div
            className="match-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <button
              className="match-modal-close"
              onClick={() => setSelectedMatch(null)}
              aria-label="Close comparison"
            >
              <X size={20} />
            </button>

            <span className="eyebrow">
              REPORT COMPARISON
            </span>

            <h2>Potential match details</h2>

            <div className="modal-match-score">

              <strong>{selectedMatch.score}%</strong>

              <span>
                {selectedMatch.confidence} confidence
              </span>

            </div>

            <div className="modal-match-reports">

              <MatchReport
                report={selectedMatch.lost}
                type="Lost"
              />

              <MatchReport
                report={selectedMatch.found}
                type="Found"
              />

            </div>

            <div className="modal-reasons">

              <strong>Matching indicators</strong>

              {selectedMatch.reasons.map((reason, index) => (

                <span key={`${selectedMatch.id}-${index}`}>
                  <CheckCircle2 size={15} />
                  {reason}
                </span>

              ))}

            </div>

            <p className="match-modal-note">
              This is a suggested connection, not a confirmed
              identification. Compare the details before taking any action.
            </p>

          </div>

        </div>

      )}

    </div>
  );
}
