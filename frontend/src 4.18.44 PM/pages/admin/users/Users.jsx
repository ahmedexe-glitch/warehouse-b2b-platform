// src/pages/admin/Users.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  Users as UsersIcon,
  Loader2,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  X as Close,
  CheckCircle,
} from "lucide-react";

const API = "http://localhost:5001/b2bWharehouse";
const PAGE_SIZE = 20;

const getUserData = () => {
  try {
    return JSON.parse(localStorage.getItem("userData") || "{}");
  } catch {
    return {};
  }
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [editUser, setEditUser] = useState(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [success, setSuccess] = useState("");

  const { email: myEmail, role: myRole = "customer" } = getUserData();

  useEffect(() => {
    (async () => {
      try {
        setError("");
        if (!myEmail) throw new Error("No user data in localStorage");

        const tok = await axios.post(`${API}/auth/jwt_token`, { email: myEmail });
        const token = tok.data.token;

        const res = await axios.get(`${API}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data.users || []);
      } catch (err) {
        setError(err.response?.data?.message || "Error fetching users");
      } finally {
        setLoading(false);
      }
    })();
  }, [myEmail]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users
      .filter((u) =>
        term
          ? u.firstName?.toLowerCase().includes(term) ||
            u.lastName?.toLowerCase().includes(term) ||
            u.email?.toLowerCase().includes(term)
          : true
      )
      .filter((u) => (roleFilter === "all" ? true : u.role === roleFilter));
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => setPage(1), [search, roleFilter]);

  const getToken = async () => {
    const tok = await axios.post(`${API}/auth/jwt_token`, { email: myEmail });
    return tok.data.token;
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      const token = await getToken();
      await axios.delete(`${API}/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setSuccess("User deleted successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete");
    }
  };

  const saveUser = async () => {
    try {
      setSaveBusy(true);
      setError("");
      const token = await getToken();
      const { _id, firstName, lastName, phone, role } = editUser;
      const res = await axios.put(
        `${API}/users/${_id}`,
        { firstName, lastName, phone, role },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUsers((prev) => prev.map((u) => (u._id === _id ? res.data.user : u)));
      setEditUser(null);
      setSuccess("User updated successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setSaveBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 max-w-4xl mx-auto">
        <AlertCircle className="h-5 w-5" />
        {error}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <UsersIcon className="h-8 w-8 text-[#0d6efd]" />
          <h2 className="text-3xl font-bold text-gray-900">Users</h2>
        </div>
        <div className="text-sm text-gray-500">
          Admin > Users
        </div>
      </div>

      {/* Success */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          {success}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRole(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
        >
          <option value="all">All roles</option>
          <option value="admin">Admin</option>
          <option value="warehouse-owner">Warehouse Owner</option>
          <option value="customer">Customer</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-[#0d6efd] text-white">
              <tr>
                <th className="px-5 py-3 text-left text-sm font-semibold">First Name</th>
                <th className="px-5 py-3 text-left text-sm font-semibold">Last Name</th>
                <th className="px-5 py-3 text-left text-sm font-semibold">Email</th>
                <th className="px-5 py-3 text-left text-sm font-semibold hidden md:table-cell">Phone</th>
                <th className="px-5 py-3 text-left text-sm font-semibold">Role</th>
                {myRole === "admin" && (
                  <th className="px-5 py-3 text-left text-sm font-semibold">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={myRole === "admin" ? 6 : 5} className="text-center py-8 text-gray-500">
                    No users found.
                  </td>
                </tr>
              ) : (
                paginated.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-sm font-medium text-gray-900">{u.firstName}</td>
                    <td className="px-5 py-4 text-sm text-gray-700">{u.lastName}</td>
                    <td className="px-5 py-4 text-sm text-gray-700 truncate max-w-[180px]">{u.email}</td>
                    <td className="px-5 py-4 text-sm text-gray-600 hidden md:table-cell">{u.phone || "—"}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                          u.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : u.role === "warehouse-owner"
                            ? "bg-green-100 text-green-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    {myRole === "admin" && (
                      <td className="px-5 py-4 text-sm">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setEditUser(u)}
                            className="text-[#0d6efd] hover:text-blue-700 flex items-center gap-1 font-medium"
                          >
                            <Pencil className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => deleteUser(u._id)}
                            className="text-red-600 hover:text-red-700 flex items-center gap-1 font-medium"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-medium text-gray-700">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Edit Modal */}
      {editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Edit User</h3>
              <button
                onClick={() => setEditUser(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <Close className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {["firstName", "lastName", "phone"].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 capitalize">
                    {field === "firstName" ? "First Name" : field === "lastName" ? "Last Name" : "Phone"}
                  </label>
                  <input
                    value={editUser[field] || ""}
                    onChange={(e) => setEditUser({ ...editUser, [field]: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Role</label>
                <select
                  value={editUser.role}
                  onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0d6efd]"
                >
                  <option value="customer">Customer</option>
                  <option value="warehouse-owner">Warehouse Owner</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <button
              onClick={saveUser}
              disabled={saveBusy}
              className="w-full bg-[#0d6efd] hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2"
            >
              {saveBusy ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}