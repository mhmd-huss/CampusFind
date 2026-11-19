import { useState } from "react";
import {
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  Clock3,
  X,
} from "lucide-react";

const sampleMatches = [
  {
    id: 1,
    score: 94,
    confidence: "High",
    reasons: ["Same category", "Similar item description", "Same building"],
    lost: {
      title: "Black leather wallet",
      category: "Accessories",
      description: "Black leather wallet with a university ID inside.",
      location: "Main Library",
      date: "Nov 12, 2026",
      image:
        "https://images.unsplash.com/photo-1627123424574-724758594e93?w=700",
    },
    found: {
      title: "Black wallet",
      category: "Accessories",
      description: "A black leather wallet found near the library entrance.",
      location: "Main Library",
      date: "Nov 13, 2026",
      image:
        "https://images.unsplash.com/photo-1627123424574-724758594e93?w=700",
    },
  },
  {
    id: 2,
    score: 86,
    confidence: "High",
    reasons: [
      "Same category",
      "Similar color and appearance",
      "Nearby locations",
    ],
    lost: {
      title: "Silver water bottle",
      category: "Personal Items",
      description: "Silver insulated bottle, around 750 ml.",
      location: "Engineering Building",
      date: "Nov 13, 2026",
      image:
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700",
    },
    found: {
      title: "Metal water bottle",
      category: "Personal Items",
      description: "A silver metal bottle found outside the engineering labs.",
      location: "Engineering Building",
      date: "Nov 14, 2026",
      image:
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700",
    },
  },
  {
    id: 3,
    score: 72,
    confidence: "Medium",
    reasons: ["Same category", "Similar description keywords"],
    lost: {
      title: "Wireless headphones",
      category: "Electronics",
      description: "Black wireless headphones in a small carrying case.",
      location: "Student Lounge",
      date: "Nov 10, 2026",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    },
    found: {
      title: "Black headphones",
      category: "Electronics",
      description: "Black wireless headphones found on a table.",
      location: "University Cafeteria",
      date: "Nov 11, 2026",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    },
  },
];

function MatchReport({ report, type }) {
  return (
    <div className="match-report">
      <div className="match-report-image">
        <img src={report.image} alt={report.title} />
        <span className={`match-report-label ${type.toLowerCase()}`}>
          {type}
        </span>
      </div>

      <div className="match-report-content">
        <span className="match-category">{report.category}</span>
        <h3>{report.title}</h3>
        <p>{report.description}</p>

        <div className="match-report-meta">
          <span>
            <MapPin size={14} />
            {report.location}
          </span>
          <span>
            <CalendarDays size={14} />
            {report.date}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Matches() {
  const [filter, setFilter] = useState("All");
  const [selectedMatch, setSelectedMatch] = useState(null);

  const filteredMatches = sampleMatches.filter((match) => {
    if (filter === "All") return true;
    return match.confidence === filter;
  });

  return (
    <div className="matches-page">
      <div className="matches-heading">
        <div>
          <span className="eyebrow">SMART MATCHING</span>
          <h1>Potential matches</h1>
          <p>
            Possible connections between lost and found item reports. Review the
            details to see if an item could be yours.
          </p>
        </div>

        <div className="matching-indicator">
          <Sparkles size={18} />
          <span>Matching preview</span>
        </div>
      </div>

      <div className="matches-intro">
        <div className="matches-intro-icon">
          <Sparkles size={20} />
        </div>
        <div>
          <strong>How matching works</strong>
          <p>
            Reports are compared using details such as category, description,
            location, and date. The percentage is an illustrative preview for
            this frontend.
          </p>
        </div>
      </div>

      <div className="matches-toolbar">
        <div>
          <h2>Suggested connections</h2>
          <span>{filteredMatches.length} possible matches</span>
        </div>

        <div className="match-filters">
          {["All", "High", "Medium"].map((option) => (
            <button
              key={option}
              className={filter === option ? "active" : ""}
              onClick={() => setFilter(option)}
            >
              {option === "All" ? "All matches" : `${option} confidence`}
            </button>
          ))}
        </div>
      </div>

      <div className="matches-list">
        {filteredMatches.length > 0 ? (
          filteredMatches.map((match) => (
            <article className="match-card" key={match.id}>
              <div className="match-card-top">
                <div className="match-score">
                  <span className="match-score-number">{match.score}%</span>
                  <span className="match-score-label">MATCH</span>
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

              <div className="match-card-bottom">
                <div className="match-reasons">
                  <span className="reasons-title">WHY IT MATCHES</span>
                  <div className="reason-list">
                    {match.reasons.map((reason) => (
                      <span key={reason}>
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
        ) : (
          <div className="matches-empty">
            <Clock3 size={32} />
            <h3>No matches in this category</h3>
            <p>Try selecting another confidence filter.</p>
          </div>
        )}
      </div>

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

            <span className="eyebrow">REPORT COMPARISON</span>
            <h2>Potential match details</h2>

            <div className="modal-match-score">
              <strong>{selectedMatch.score}%</strong>
              <span>{selectedMatch.confidence} confidence</span>
            </div>

            <div className="modal-match-reports">
              <MatchReport report={selectedMatch.lost} type="Lost" />
              <MatchReport report={selectedMatch.found} type="Found" />
            </div>

            <div className="modal-reasons">
              <strong>Matching indicators</strong>
              {selectedMatch.reasons.map((reason) => (
                <span key={reason}>
                  <CheckCircle2 size={15} />
                  {reason}
                </span>
              ))}
            </div>

            <p className="match-modal-note">
              This is a suggested connection, not a confirmed identification.
              Compare the details before taking any action.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
