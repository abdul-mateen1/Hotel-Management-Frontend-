import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  KeyRound,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Eye,
  X,
} from "lucide-react";
import {
  getRoles,
  createRoles,
  updateRoles,
  deleteRoles,
} from "@/services/rolesService";
import { getPermissionsByRole } from "@/services/rolePermissionsService";
import { extractApiError } from "@/lib/utils";

const EMPTY_ROLE_FORM = {
  roleName: "",
  description: "",
  isActive: true,
};

export default function RolesManagement() {
  const navigate = useNavigate();

  const [roles, setRoles] = useState([]);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Create / Edit Modal state
  const [modalMode, setModalMode] = useState(null); // "create" | "edit" | null
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState(EMPTY_ROLE_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation modal
  const [deletingRole, setDeletingRole] = useState(null);

  // Quick view permissions modal
  const [viewingRole, setViewingRole] = useState(null);
  const [rolePermissions, setRolePermissions] = useState([]);
  const [loadingRolePerms, setLoadingRolePerms] = useState(false);

  const fetchRolesList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getRoles(includeInactive);
      setRoles(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(extractApiError(err, "Failed to load roles from the server."));
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }, [includeInactive]);

  useEffect(() => {
    fetchRolesList();
  }, [fetchRolesList]);

  const filteredRoles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (role) =>
        role.roleName?.toLowerCase().includes(q) ||
        role.description?.toLowerCase().includes(q) ||
        String(role.roleId).includes(q)
    );
  }, [roles, searchQuery]);

  const stats = useMemo(() => {
    const active = roles.filter((r) => r.isActive).length;
    return {
      total: roles.length,
      active,
      inactive: roles.length - active,
    };
  }, [roles]);

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedRole(null);
    setFormData(EMPTY_ROLE_FORM);
    setFormError("");
  };

  const openEditModal = (role) => {
    setModalMode("edit");
    setSelectedRole(role);
    setFormData({
      roleName: role.roleName || "",
      description: role.description || "",
      isActive: Boolean(role.isActive),
    });
    setFormError("");
  };

  const closeFormModal = () => {
    setModalMode(null);
    setSelectedRole(null);
    setFormError("");
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = formData.roleName.trim();
    if (!trimmedName) {
      setFormError("Role name is required.");
      return;
    }

    setSubmitting(true);
    try {
      if (modalMode === "create") {
        await createRoles({
          roleName: trimmedName,
          description: formData.description.trim() || null,
        });
        setSuccessMsg(`Role "${trimmedName}" created successfully.`);
      } else if (modalMode === "edit" && selectedRole) {
        await updateRoles(selectedRole.roleId, {
          roleName: trimmedName,
          description: formData.description.trim() || null,
          isActive: Boolean(formData.isActive),
        });
        setSuccessMsg(`Role "${trimmedName}" updated successfully.`);
      }
      closeFormModal();
      await fetchRolesList();
    } catch (err) {
      setFormError(extractApiError(err, "Failed to save role."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingRole) return;
    setSubmitting(true);
    setError("");
    try {
      await deleteRoles(deletingRole.roleId);
      setSuccessMsg(`Role "${deletingRole.roleName}" deleted successfully.`);
      setDeletingRole(null);
      await fetchRolesList();
    } catch (err) {
      setError(extractApiError(err, "Failed to delete role."));
      setDeletingRole(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewPermissions = async (role) => {
    setViewingRole(role);
    setRolePermissions([]);
    setLoadingRolePerms(true);
    try {
      const res = await getPermissionsByRole(role.roleId);
      setRolePermissions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        extractApiError(err, `Failed to load permissions for ${role.roleName}.`)
      );
      setViewingRole(null);
    } finally {
      setLoadingRolePerms(false);
    }
  };

  return (
    <div className="w-full bg-gray-50 min-h-full p-4 sm:p-6 text-gray-800">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Roles Management
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Create, update, activate/deactivate roles and assign permissions to each role.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/dashboard/permissions")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-orange-500" />
            Manage Permissions
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard/role-permissions")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition cursor-pointer"
          >
            Role-Permissions Matrix
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Role
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Total Roles Loaded
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Active Roles
          </p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {stats.active}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Inactive Roles
          </p>
          <p className="text-2xl font-bold text-gray-500 mt-1">
            {stats.inactive}
          </p>
        </div>
      </div>

      {/* Feedback Banners */}
      {successMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="text-green-700 hover:text-green-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchRolesList}
            className="text-xs font-semibold underline hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by role name, description, or ID..."
            className="w-full pl-10 pr-9 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => setIncludeInactive(e.target.checked)}
              className="w-4 h-4 accent-orange-500 rounded cursor-pointer"
            />
            <span>Include inactive</span>
          </label>

          <button
            type="button"
            onClick={fetchRolesList}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Roles Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-orange-500 text-white text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">ID</th>
                <th className="py-3.5 px-4 font-semibold">Role Name</th>
                <th className="py-3.5 px-4 font-semibold">Description</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Created</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse bg-white">
                    <td className="py-4 px-4">
                      <div className="h-4 w-8 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-28 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-52 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 w-16 bg-gray-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-24 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-7 w-40 bg-gray-200 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredRoles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-gray-500">
                    No roles found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredRoles.map((role) => (
                  <tr key={role.roleId} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                      #{role.roleId}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-900 whitespace-nowrap">
                      {role.roleName}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">
                      {role.description || (
                        <span className="italic text-gray-400">No description</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          role.isActive
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-gray-100 text-gray-600 border border-gray-300"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            role.isActive ? "bg-green-600" : "bg-gray-400"
                          }`}
                        />
                        {role.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap text-xs">
                      {role.createdAt
                        ? new Date(role.createdAt).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewPermissions(role)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition cursor-pointer"
                          title="View permissions assigned to this role"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/dashboard/role-permissions?roleId=${role.roleId}`)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition cursor-pointer"
                          title="Assign or edit permissions for this role"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          Permissions
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(role)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-orange-500 text-white hover:bg-orange-600 transition shadow-sm cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingRole(role)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-gray-100 text-red-700 border border-gray-300 hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Role Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-gray-200 shadow-xl overflow-hidden">
            <div className="bg-orange-500 px-5 py-4 flex items-center justify-between text-white">
              <h3 className="font-semibold text-base">
                {modalMode === "create"
                  ? "Create New Role"
                  : `Update Role #${selectedRole?.roleId}`}
              </h3>
              <button
                type="button"
                onClick={closeFormModal}
                className="text-orange-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Role Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  placeholder="e.g., FrontDeskSupervisor"
                  value={formData.roleName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, roleName: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Must be unique (1–50 characters).
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={250}
                  placeholder="Describe the responsibilities of this role..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                />
              </div>

              {modalMode === "edit" && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.isActive ? "true" : "false"}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isActive: e.target.value === "true",
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-gray-300 bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? "Saving..."
                    : modalMode === "create"
                    ? "Create Role"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Assigned Permissions Modal */}
      {viewingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full border border-gray-200 shadow-xl overflow-hidden">
            <div className="bg-orange-500 px-5 py-4 flex items-center justify-between text-white">
              <div>
                <h3 className="font-semibold text-base">
                  Permissions for {viewingRole.roleName}
                </h3>
                <p className="text-xs text-orange-100">
                  Role #{viewingRole.roleId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingRole(null)}
                className="text-orange-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto">
              {loadingRolePerms ? (
                <p className="text-sm text-gray-500 text-center py-6">
                  Loading assigned permissions...
                </p>
              ) : rolePermissions.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-600">
                    No permissions are assigned to this role yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {rolePermissions.map((perm) => (
                    <div
                      key={perm.permissionId}
                      className="flex items-start justify-between gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-900">
                            {perm.permissionName}
                          </span>
                          <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-white border border-gray-300 text-gray-700">
                            {perm.permissionCode}
                          </span>
                        </div>
                        {perm.description && (
                          <p className="text-xs text-gray-500 mt-1">
                            {perm.description}
                          </p>
                        )}
                      </div>
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-orange-50 text-orange-700 border border-orange-200 shrink-0">
                        {perm.moduleName}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
              <span className="text-xs text-gray-500">
                Total: {rolePermissions.length} permission(s)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewingRole(null)}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = viewingRole.roleId;
                    setViewingRole(null);
                    navigate(`/dashboard/role-permissions?roleId=${id}`);
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
                >
                  Edit Permissions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full border border-gray-200 shadow-xl p-5">
            <h3 className="text-base font-bold text-gray-900">Delete Role</h3>
            <p className="text-sm text-gray-600 mt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-orange-600">
                {deletingRole.roleName}
              </span>{" "}
              (#{deletingRole.roleId})? This will deactivate and remove the role from active selection.
            </p>

            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setDeletingRole(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-gray-300 bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={submitting}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
