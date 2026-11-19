import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Users } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";

// Sample data. Real data will come from the backend.
const initialUsers = [
  {
    id: 1,
    name: "Layla Haddad",
    email: "layla.haddad@university.edu",
    role: "Student",
    joined: "Sep 3, 2026",
    reports: 4,
    status: "Active",
  },
  {
    id: 2,
    name: "Omar Darwish",
    email: "omar.darwish@university.edu",
    role: "Student",
    joined: "Sep 5, 2026",
    reports: 2,
    status: "Active",
  },
  {
    id: 3,
    name: "Rima Saab",
    email: "rima.saab@university.edu",
    role: "Student",
    joined: "Sep 9, 2026",
    reports: 1,
    status: "Active",
  },
  {
    id: 4,
    name: "Karim Aoun",
    email: "karim.aoun@university.edu",
    role: "Student",
    joined: "Sep 12, 2026",
    reports: 3,
    status: "Suspended",
  },
  {
    id: 5,
    name: "Nadine Mansour",
    email: "nadine.mansour@university.edu",
    role: "Student",
    joined: "Oct 1, 2026",
    reports: 1,
    status: "Active",
  },
  {
    id: 6,
    name: "Hadi Jaber",
    email: "hadi.jaber@university.edu",
    role: "Student",
    joined: "Oct 14, 2026",
    reports: 0,
    status: "Active",
  },
  {
    id: 7,
    name: "Campus Admin",
    email: "admin@university.edu",
    role: "Administrator",
    joined: "Aug 20, 2026",
    reports: 0,
    status: "Active",
  },
];

export default function ManageUsers() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [pendingUser, setPendingUser] = useState(null);

  const filteredUsers = useMemo(() => {
    const searchText = search.toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      const matchesRole = roleFilter === "All" || user.role === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, search, statusFilter, roleFilter]);

  function setUserStatus(id, status) {
    setUsers((previous) =>
      previous.map((user) => (user.id === id ? { ...user, status } : user)),
    );
  }

  function confirmSuspend() {
    setUserStatus(pendingUser.id, "Suspended");
    setPendingUser(null);
  }

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Manage users</h1>
          <p>View student accounts and suspend or reactivate access.</p>
        </div>

        <div className="reports-count">
          <Users size={19} />
          <span>{filteredUsers.length} users</span>
        </div>
      </div>

      <p className="sample-note">
        Sample data. Changes reset when you reload the page.
      </p>

      <div className="reports-toolbar">
        <div className="reports-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by name or email..."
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
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          >
            <option value="All">All roles</option>
            <option value="Student">Students</option>
            <option value="Administrator">Administrators</option>
          </select>
        </div>
      </div>

      <div className="results-label">
        <span>REGISTERED USERS</span>
        <span>{filteredUsers.length} results</span>
      </div>

      {filteredUsers.length > 0 ? (
        <div className="activity-panel admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>ROLE</th>
                <th>JOINED</th>
                <th>REPORTS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.name}</strong>
                  </td>
                  <td className="muted">{user.email}</td>
                  <td>{user.role}</td>
                  <td className="muted">{user.joined}</td>
                  <td>{user.reports}</td>
                  <td>
                    <StatusBadge status={user.status} />
                  </td>
                  <td>
                    {user.role === "Administrator" ? (
                      <span className="muted">—</span>
                    ) : user.status === "Active" ? (
                      <button
                        className="row-button reject"
                        onClick={() => setPendingUser(user)}
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        className="row-button"
                        onClick={() => setUserStatus(user.id, "Active")}
                      >
                        Reactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="reports-empty">
          <Users size={34} />
          <h3>No users found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      )}

      {pendingUser && (
        <div
          className="report-modal-backdrop"
          onClick={() => setPendingUser(null)}
        >
          <div
            className="confirm-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Suspend this account?</h3>
            <p>
              <strong>{pendingUser.name}</strong> ({pendingUser.email}) will no
              longer be able to sign in or submit reports and claims. You can
              reactivate the account at any time.
            </p>

            <div className="confirm-actions">
              <button
                className="confirm-cancel"
                onClick={() => setPendingUser(null)}
              >
                Cancel
              </button>
              <button
                className="confirm-submit reject"
                onClick={confirmSuspend}
              >
                Suspend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
