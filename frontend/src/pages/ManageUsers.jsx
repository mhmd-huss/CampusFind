import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Users } from "lucide-react";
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

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [pendingUser, setPendingUser] = useState(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          search,
          status: statusFilter,
          role: roleFilter,
          page,
          limit: PAGE_SIZE,
        });

        const data = await apiFetch(`/users?${params}`);

        setUsers(data.users);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setPageError("");
      } catch (err) {
        setPageError(err.message);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search, statusFilter, roleFilter, page]);

  async function setUserStatus(id, status) {
    try {
      await apiFetch(`/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setUsers((previous) =>
        previous.map((user) => (user.id === id ? { ...user, status } : user)),
      );
      setPageError("");
    } catch (err) {
      setPageError(err.message);
    }
  }

  async function confirmSuspend() {
    await setUserStatus(pendingUser.id, "Suspended");
    setPendingUser(null);
  }

  if (loading) {
    return (
      <div className="reports-page">
        <p>Loading users...</p>
      </div>
    );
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
          <span>{total} users</span>
        </div>
      </div>

      <div className="reports-toolbar">
        <div className="reports-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by name or email..."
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
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>

          <select
            value={roleFilter}
            onChange={(event) => {
              setRoleFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="All">All roles</option>
            <option value="Student">Students</option>
            <option value="Administrator">Administrators</option>
          </select>
        </div>
      </div>

      <div className="results-label">
        <span>REGISTERED USERS</span>
        <span>{total} results</span>
      </div>
      {pageError && <div className="form-error">{pageError}</div>}

      {users.length > 0 ? (
        <>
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
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>
                        {user.firstName} {user.lastName}
                      </strong>
                    </td>
                    <td className="muted">{user.email}</td>
                    <td>{user.role}</td>
                    <td className="muted">{formatDate(user.createdAt)}</td>
                    <td>{user.reportsCount}</td>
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
              <strong>
                {pendingUser.firstName} {pendingUser.lastName}
              </strong>{" "}
              ({pendingUser.email}) will no longer be able to sign in or submit
              reports and claims. You can reactivate the account at any time.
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
