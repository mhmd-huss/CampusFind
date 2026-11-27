import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  MapPin,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeading from "../components/SectionHeading.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useEffect, useState } from "react";
import { getStudentDashboard } from "../services/dashboardService.js";


function WelcomePanel() {
  return (
    <section className="welcome-panel">
      <div className="welcome-copy">
        <span className="welcome-kicker">
          <span /> A LITTLE GOOD CAN GO A LONG WAY
        </span>
        <h1>
          Lost something?
          <br />
          <em>Let's find it.</em>
        </h1>
        <p>
          CampusFind brings your university community together to return lost
          belongings to the people they belong to.
        </p>
        <div className="welcome-actions">
          <Link to="/report" className="button button-light">
            <Plus size={17} /> Report an item
          </Link>
          <Link to="/reports" className="welcome-link">
            Explore reports <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
      <div className="welcome-art" aria-hidden="true">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-sun" />
        <div className="art-card art-card-back">
          <span className="art-card-line" />
          <span className="art-card-line short" />
          <span className="art-card-chip" />
        </div>
        <div className="art-card art-card-front">
          <div className="art-card-icon">
            <Sparkles size={21} />
          </div>
          <span className="art-card-line" />
          <span className="art-card-line short" />
          <span className="art-card-caption">
            A match is closer than you think.
          </span>
        </div>
        <span className="art-spark spark-a">✳</span>
        <span className="art-spark spark-b">✦</span>
      </div>
      <div className="welcome-index">
        01 <span /> COMMUNITY
      </div>
    </section>
  );
}


function QuickStats({ stats }) {
  const cards = [
    {
      label: "Your reports",
      value: stats?.totalReports ?? 0,
      detail: `${stats?.lostReports ?? 0} lost · ${stats?.foundReports ?? 0} found`,
      icon: Clock3,
      trend: "Your activity",
    },
    {
      label: "Potential matches",
      value: stats?.potentialMatches ?? 0,
      detail: "Possible connections found",
      icon: Sparkles,
      trend: "Smart suggestions",
    },
    {
      label: "Items returned",
      value: stats?.returnedItems ?? 0,
      detail: "Back with their owners",
      icon: TrendingUp,
      trend: "Your recovered items",
    },
  ];

  return (
    <section className="stats-grid" aria-label="Your activity summary">
      {cards.map(({ label, value, detail, icon: Icon, trend }) => (
        <article className="stat-item" key={label}>
          <div className="stat-top">
            <span>{label}</span>
            <Icon size={17} strokeWidth={1.7} />
          </div>

          <div className="stat-value">
            {String(value).padStart(2, "0")}
          </div>

          <div className="stat-bottom">
            <span>{detail}</span>
            <small>{trend}</small>
          </div>
        </article>
      ))}
    </section>
  );
}

function MatchCard({ match }) {
  return (
    <article className="match-card">
      <div className="match-card-top">
        <span className="match-id">MATCH · {match.id}</span>
        <span className="match-score">
          <strong>{match.score}</strong>
          <small>% match</small>
        </span>
      </div>
      <div className="match-comparison">
        <div className="match-object">
          <span className="object-symbol lost-symbol">↗</span>
          <div>
            <small>REPORTED LOST</small>
            <strong>{match.lost}</strong>
          </div>
        </div>
        <div className="match-connector">
          <span />
        </div>
        <div className="match-object">
          <span className="object-symbol found-symbol">↙</span>
          <div>
            <small>POSSIBLY FOUND</small>
            <strong>{match.found}</strong>
          </div>
        </div>
      </div>
      <div className="match-reason">
        <Sparkles size={14} />
        <span>{match.note}</span>
      </div>
      <div className="match-card-footer">
        <span>
          <MapPin size={13} />
          {match.location}
        </span>
        <Link to="/matches">
          Review match <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}


function ActivityList({ reports = [] }) {
  const colors = ["lavender", "peach", "sage"];

  function getInitials(title) {
    return title
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  function formatDate(value) {
    if (!value) return "";

    return new Date(value).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <div className="activity-list">
      {reports.length > 0 ? (
        reports.map((item, index) => (
          <article className="activity-row" key={item.id}>
            <div className={`item-monogram monogram-${colors[index % colors.length]}`}>
              {getInitials(item.title)}
            </div>

            <div className="activity-main">
              <strong>{item.title}</strong>

              <span>
                {item.category} <i>·</i>
                <MapPin size={12} />
                {item.location}
              </span>
            </div>

            <div className="activity-meta">
              <StatusBadge status={item.type} />
              <small>{formatDate(item.created_at)}</small>
            </div>
          </article>
        ))
      ) : (
        <p>No recent approved reports yet.</p>
      )}
    </div>
  );
}


export default function Dashboard() {
  const [data, setData] = useState({
    stats: {
      totalReports: 0,
      lostReports: 0,
      foundReports: 0,
      potentialMatches: 0,
      returnedItems: 0,
    },
    suggestions: [],
    recentReports: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const result = await getStudentDashboard({
          signal: controller.signal,
        });

        setData(result);

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Student dashboard error:", err);
          setError(err.message || "Could not load dashboard.");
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

  function formatReasons(value) {
    if (!value) return "Potential similarity detected.";

    return String(value).split(";").join(", ");
  }

  return (
    <div className="dashboard-page">

      <div className="page-intro">
        <div>
          <span className="eyebrow">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>

          <h2>
            Good to see you<span className="greeting-dot">.</span>
          </h2>

          <p>Here's what's happening around your campus.</p>
        </div>

        <Link to="/report" className="button button-primary">
          <Plus size={17} /> New report
        </Link>
      </div>

      <WelcomePanel />

      {loading && <p>Loading your dashboard...</p>}

      {error && <p className="form-error">{error}</p>}

      {!loading && !error && (
        <>
          <QuickStats stats={data.stats} />

          <section className="dashboard-section matches-section">

            <SectionHeading
              eyebrow="POWERED BY SMART MATCHING"
              title="A possible happy ending"
              action={
                <Link to="/matches" className="text-link">
                  See all matches <ArrowRight size={15} />
                </Link>
              }
            />

            <div className="matches-intro">
              <span className="matches-spark">
                <Sparkles size={17} />
              </span>

              <p>
                CampusFind compares lost and found reports to surface
                items that may belong together.
              </p>
            </div>

            <div className="matches-grid">
              {data.suggestions.length > 0 ? (
                data.suggestions.map((match) => (
                  <MatchCard
                    key={match.match_id}
                    match={{
                      id: match.match_id,
                      score: match.score,
                      lost: match.lost_title,
                      found: match.found_title,
                      location: match.location,
                      note: formatReasons(match.reasons),
                    }}
                  />
                ))
              ) : (
                <p>No potential matches yet.</p>
              )}
            </div>
          </section>

          <section className="dashboard-section activity-section">

            <SectionHeading
              eyebrow="FROM AROUND CAMPUS"
              title="Recently reported"
              action={
                <Link to="/reports" className="text-link">
                  Browse all reports <ArrowRight size={15} />
                </Link>
              }
            />

            <div className="activity-panel">
              <ActivityList reports={data.recentReports} />
            </div>

          </section>

          <section className="closing-note">
            <div className="closing-mark">“</div>
            <p>
              One person's lost item can be another person's
              chance to make someone's day.
            </p>
            <span>THAT'S THE CAMPUSFIND SPIRIT</span>
          </section>
        </>
      )}

    </div>
  );
}