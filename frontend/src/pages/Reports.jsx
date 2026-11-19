import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  PackageSearch,
} from "lucide-react";

const sampleReports = [
  {
    id: 1,
    title: "Black leather wallet",
    description: "A black leather wallet with a university ID inside.",
    category: "Accessories",
    type: "Lost",
    location: "Main Library",
    date: "Nov 12, 2026",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=700",
  },
  {
    id: 2,
    title: "Silver water bottle",
    description: "A silver insulated bottle left near the cafeteria.",
    category: "Personal Items",
    type: "Found",
    location: "University Cafeteria",
    date: "Nov 13, 2026",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700",
  },
  {
    id: 3,
    title: "Wireless headphones",
    description: "Black wireless headphones in a small carrying case.",
    category: "Electronics",
    type: "Found",
    location: "Engineering Building",
    date: "Nov 11, 2026",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
  },
  {
    id: 4,
    title: "Blue notebook",
    description: "A blue notebook containing lecture notes.",
    category: "Stationery",
    type: "Lost",
    location: "Lecture Hall 2",
    date: "Nov 10, 2026",
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=700",
  },
  {
    id: 5,
    title: "Car keys",
    description: "A set of keys with a small metal keychain.",
    category: "Accessories",
    type: "Found",
    location: "Student Parking",
    date: "Nov 14, 2026",
    image: "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=700",
  },
  {
    id: 6,
    title: "Laptop charger",
    description: "A black laptop charger, possibly for a Dell laptop.",
    category: "Electronics",
    type: "Lost",
    location: "Computer Lab",
    date: "Nov 14, 2026",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=700",
  },
];

const categories = [
  "All categories",
  "Electronics",
  "Accessories",
  "Personal Items",
  "Stationery",
];

export default function Reports() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [selectedReport, setSelectedReport] = useState(null);

  const filteredReports = useMemo(() => {
    return sampleReports.filter((report) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        report.title.toLowerCase().includes(searchText) ||
        report.description.toLowerCase().includes(searchText) ||
        report.location.toLowerCase().includes(searchText);

      const matchesType = typeFilter === "All" || report.type === typeFilter;

      const matchesCategory =
        categoryFilter === "All categories" ||
        report.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [search, typeFilter, categoryFilter]);

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <span className="eyebrow">CAMPUS COMMUNITY</span>
          <h1>Browse items</h1>
          <p>Find lost belongings or help someone recover theirs.</p>
        </div>

        <div className="reports-count">
          <PackageSearch size={19} />
          <span>{filteredReports.length} reports</span>
        </div>
      </div>

      <div className="reports-toolbar">
        <div className="reports-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by item, description, or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="reports-filters">
          <SlidersHorizontal size={17} />
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="All">All reports</option>
            <option value="Lost">Lost items</option>
            <option value="Found">Found items</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="reports-results">
        <div className="results-label">
          <span>RECENT REPORTS</span>
          <span>{filteredReports.length} results</span>
        </div>

        {filteredReports.length > 0 ? (
          <div className="reports-grid">
            {filteredReports.map((report) => (
              <article
                className="report-card"
                key={report.id}
                onClick={() => setSelectedReport(report)}
              >
                <div className="report-image">
                  <img src={report.image} alt={report.title} />
                  <span className={`report-type ${report.type.toLowerCase()}`}>
                    {report.type}
                  </span>
                </div>

                <div className="report-card-content">
                  <div className="report-category">{report.category}</div>
                  <h3>{report.title}</h3>
                  <p>{report.description}</p>

                  <div className="report-meta">
                    <span>
                      <MapPin size={14} /> {report.location}
                    </span>
                    <span>
                      <CalendarDays size={14} /> {report.date}
                    </span>
                  </div>

                  <button
                    className="report-details-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedReport(report);
                    }}
                  >
                    View details <ArrowUpRight size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="reports-empty">
            <PackageSearch size={34} />
            <h3>No reports found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        )}
      </div>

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

            <img src={selectedReport.image} alt={selectedReport.title} />

            <div className="report-modal-content">
              <span
                className={`report-type ${selectedReport.type.toLowerCase()}`}
              >
                {selectedReport.type}
              </span>
              <div className="report-category">{selectedReport.category}</div>
              <h2>{selectedReport.title}</h2>
              <p>{selectedReport.description}</p>

              <div className="modal-meta">
                <span>
                  <MapPin size={16} /> {selectedReport.location}
                </span>
                <span>
                  <CalendarDays size={16} /> {selectedReport.date}
                </span>
              </div>

              <button
                className="modal-action"
                onClick={() =>
                  alert("Claim functionality will be connected later.")
                }
              >
                {selectedReport.type === "Found"
                  ? "Claim this item"
                  : "I found this item"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
