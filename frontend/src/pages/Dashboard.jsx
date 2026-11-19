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

const activity = [
  {
    initials: "EA",
    color: "lavender",
    title: "Wireless earbuds",
    category: "Electronics",
    place: "Central Library",
    date: "Today · 10:42 AM",
    status: "Found",
  },
  {
    initials: "ID",
    color: "peach",
    title: "Student ID holder",
    category: "Personal items",
    place: "Engineering Building",
    date: "Yesterday · 3:18 PM",
    status: "Lost",
  },
  {
    initials: "CL",
    color: "sage",
    title: "Scientific calculator",
    category: "Study essentials",
    place: "Room B204",
    date: "Nov 10 · 1:05 PM",
    status: "Found",
  },
];

const suggestions = [
  {
    id: "CF-2048",
    lost: "White wireless earbuds",
    found: "White earbuds case",
    location: "Central Library",
    score: 94,
    note: "Same category, matching color and nearby report dates.",
  },
  {
    id: "CF-2042",
    lost: "Blue student ID holder",
    found: "Blue card wallet",
    location: "Engineering Building",
    score: 82,
    note: "Similar description and reported in the same building.",
  },
];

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

function QuickStats() {
  const stats = [
    {
      label: "Your reports",
      value: "04",
      detail: "2 lost · 2 found",
      icon: Clock3,
      trend: "Your activity",
    },
    {
      label: "Potential matches",
      value: "02",
      detail: "Waiting for your review",
      icon: Sparkles,
      trend: "Smart suggestions",
    },
    {
      label: "Items returned",
      value: "03",
      detail: "Back with their owners",
      icon: TrendingUp,
      trend: "Community impact",
    },
  ];
  return (
    <section className="stats-grid" aria-label="Your activity summary">
      {stats.map(({ label, value, detail, icon: Icon, trend }) => (
        <article className="stat-item" key={label}>
          <div className="stat-top">
            <span>{label}</span>
            <Icon size={17} strokeWidth={1.7} />
          </div>
          <div className="stat-value">{value}</div>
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

function ActivityList() {
  return (
    <div className="activity-list">
      {activity.map((item) => (
        <article className="activity-row" key={item.title}>
          <div className={`item-monogram monogram-${item.color}`}>
            {item.initials}
          </div>
          <div className="activity-main">
            <strong>{item.title}</strong>
            <span>
              {item.category} <i>·</i> <MapPin size={12} />
              {item.place}
            </span>
          </div>
          <div className="activity-meta">
            <StatusBadge status={item.status} />
            <small>{item.date}</small>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Dashboard() {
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
      <QuickStats />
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
            CampusFind compares lost and found reports to surface items that may
            belong together.
          </p>
        </div>
        <div className="matches-grid">
          {suggestions.map((match) => (
            <MatchCard match={match} key={match.id} />
          ))}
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
          <ActivityList />
        </div>
      </section>
      <section className="closing-note">
        <div className="closing-mark">“</div>
        <p>
          One person's lost item can be another person's chance to make
          someone's day.
        </p>
        <span>THAT'S THE CAMPUSFIND SPIRIT</span>
      </section>
    </div>
  );
}
