import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  KeyRound,
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  getPermissions,
  createPermission,
  updatePermission,
  deletePermission,
} from "@/services/permissionsService";
import { getRolesByPermission } from "@/services/rolePermissionsService";
import { extractApiError } from "@/lib/utils";

const EMPTY_PERMISSION_FORM = {
  permissionCode: "",
  permissionName: "",
  moduleName: "",
  description: "",
  isActive: true,
};

export default function PermissionsManagement() {
  const navigate = useNavigate();

  const [permissions, setPermissions] = useState([]);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Create / Edit Modal
  const [modalMode, setModalMode] = useState(null); // "create" | "edit" | null
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [formData, setFormData] = useState(EMPTY_PERMISSION_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Deactivate (Delete) Modal
  const [deletingPermission, setDeletingPermission] = useState(null);

  // Assigned Roles Modal
  const [viewingPermission, setViewingPermission] = useState(null);
  const [assignedRoles, setAssignedRoles] = useState([]);
  const [loadingAssignedRoles, setLoadingAssignedRoles] = useState(false);

  const fetchPermissionsList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getPermissions(includeInactive);
      setPermissions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        extractApiError(err, "Failed to load permissions from the server.")
      );
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  }, [includeInactive]);

  useEffect(() => {
    fetchPermissionsList();
  }, [fetchPermissionsList]);

  const moduleNames = useMemo(() => {
    const unique = new Set(
      permissions.map((p) => p.moduleName?.trim()).filter(Boolean)
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [permissions]);

  const filteredPermissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return permissions.filter((perm) => {
      if (selectedModule !== "ALL" && perm.moduleName !== selectedModule) {
        return false;
      }
      if (!q) return true;
      return (
        perm.permissionCode?.toLowerCase().includes(q) ||
        perm.permissionName?.toLowerCase().includes(q) ||
        perm.moduleName?.toLowerCase().includes(q) ||
        perm.description?.toLowerCase().includes(q) ||
        String(perm.permissionId).includes(q)
      );
    });
  }, [permissions, searchQuery, selectedModule]);

  const stats = useMemo(() => {
    const active = permissions.filter((p) => p.isActive).length;
    return {
      total: permissions.length,
      active,
      modules: moduleNames.length,
    };
  }, [permissions, moduleNames]);

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedPermission(null);
    setFormData(EMPTY_PERMISSION_FORM);
    setFormError("");
  };

  const openEditModal = (perm) => {
    setModalMode("edit");
    setSelectedPermission(perm);
    setFormData({
      permissionCode: perm.permissionCode || "",
      permissionName: perm.permissionName || "",
      moduleName: perm.moduleName || "",
      description: perm.description || "",
      isActive: Boolean(perm.isActive),
    });
    setFormError("");
  };

  const closeFormModal = () => {
    setModalMode(null);
    setSelectedPermission(null);
    setFormError("");
  };

  const handleSavePermission = async (e) => {
    e.preventDefault();
    setFormError("");

    const permissionCode = formData.permissionCode.trim();
    const permissionName = formData.permissionName.trim();
    const moduleName = formData.moduleName.trim();

    if (!permissionCode || !permissionName || !moduleName) {
      setFormError(
        "Permission Code, Permission Name, and Module Name are all required."
      );
      return;
    }

    setSubmitting(true);
    try {
      if (modalMode === "create") {
        await createPermission({
          permissionCode,
          permissionName,
          moduleName,
          description: formData.description.trim() || null,
        });
        setSuccessMsg(`Permission "${permissionCode}" created successfully.`);
      } else if (modalMode === "edit" && selectedPermission) {
        await updatePermission(selectedPermission.permissionId, {
          permissionCode,
          permissionName,
          moduleName,
          description: formData.description.trim() || null,
          isActive: Boolean(formData.isActive),
        });
        setSuccessMsg(`Permission "${permissionCode}" updated successfully.`);
      }
      closeFormModal();
      await fetchPermissionsList();
    } catch (err) {
      setFormError(extractApiError(err, "Failed to save permission."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateConfirm = async () => {
    if (!deletingPermission) return;
    setSubmitting(true);
    setError("");
    try {
      await deletePermission(deletingPermission.permissionId);
      setSuccessMsg(
        `Permission "${deletingPermission.permissionCode}" deactivated successfully.`
      );
      setDeletingPermission(null);
      await fetchPermissionsList();
    } catch (err) {
      setError(extractApiError(err, "Failed to deactivate permission."));
      setDeletingPermission(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewAssignedRoles = async (perm) => {
    setViewingPermission(perm);
    setAssignedRoles([]);
    setLoadingAssignedRoles(true);
    try {
      const res = await getRolesByPermission(perm.permissionId);
      setAssignedRoles(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(
        extractApiError(
          err,
          `Failed to load roles for ${perm.permissionCode}.`
        )
      );
      setViewingPermission(null);
    } finally {
      setLoadingAssignedRoles(false);
    }
  };

  return (
    <div className="w-full bg-gray-50 min-h-full p-4 sm:p-6 text-gray-800">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Permissions Management
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Define granular permission codes grouped by module and inspect which roles hold each permission.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/dashboard/roles")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-orange-500" />
            Manage Roles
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
            New Permission
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Total Permissions
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Active Permissions
          </p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {stats.active}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Modules Covered
          </p>
          <p className="text-2xl font-bold text-orange-600 mt-1">
            {stats.modules}
          </p>
        </div>
      </div>

      {/* Banners */}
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
            onClick={fetchPermissionsList}
            className="text-xs font-semibold underline hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by code, name, module, or description..."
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

          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="ALL">All Modules ({moduleNames.length})</option>
            {moduleNames.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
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
            onClick={fetchPermissionsList}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Permissions Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-orange-500 text-white text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">ID</th>
                <th className="py-3.5 px-4 font-semibold">Module</th>
                <th className="py-3.5 px-4 font-semibold">Code</th>
                <th className="py-3.5 px-4 font-semibold">Permission Name</th>
                <th className="py-3.5 px-4 font-semibold">Description</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse bg-white">
                    <td className="py-4 px-4">
                      <div className="h-4 w-8 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 w-20 bg-gray-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-32 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-28 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-44 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 w-16 bg-gray-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-7 w-40 bg-gray-200 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredPermissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-gray-500">
                    No permissions found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredPermissions.map((perm) => (
                  <tr
                    key={perm.permissionId}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-gray-700 whitespace-nowrap">
                      #{perm.permissionId}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200">
                        {perm.moduleName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2 py-1 rounded bg-gray-100 border border-gray-200 font-mono text-xs text-gray-800">
                        {perm.permissionCode}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-gray-900 whitespace-nowrap">
                      {perm.permissionName}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">
                      {perm.description || (
                        <span className="italic text-gray-400">No description</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          perm.isActive
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-gray-100 text-gray-600 border border-gray-300"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            perm.isActive ? "bg-green-600" : "bg-gray-400"
                          }`}
                        />
                        {perm.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewAssignedRoles(perm)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition cursor-pointer"
                          title="View roles assigned this permission"
                        >
                          <Users className="w-3.5 h-3.5" />
                          Roles
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(perm)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-orange-500 text-white hover:bg-orange-600 transition shadow-sm cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={!perm.isActive}
                          onClick={() => setDeletingPermission(perm)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-gray-100 text-red-700 border border-gray-300 hover:bg-red-600 hover:text-white hover:border-red-600 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          title={
                            perm.isActive
                              ? "Deactivate this permission"
                              : "Already inactive (use Edit to reactivate)"
                          }
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Deactivate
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

      {/* Create / Edit Permission Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-gray-200 shadow-xl overflow-hidden">
            <div className="bg-orange-500 px-5 py-4 flex items-center justify-between text-white">
              <h3 className="font-semibold text-base">
                {modalMode === "create"
                  ? "Create New Permission"
                  : `Update Permission #${selectedPermission?.permissionId}`}
              </h3>
              <button
                type="button"
                onClick={closeFormModal}
                className="text-orange-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePermission} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Permission Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., ROLES_MANAGE or USERS_CREATE"
                  value={formData.permissionCode}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      permissionCode: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Unique identifier checked by <code>hasPermission(...)</code> in code.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Permission Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Manage Roles"
                  value={formData.permissionName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      permissionName: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Module Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  list="module-name-suggestions"
                  placeholder="e.g., Users, Rooms, Reservations, Security"
                  value={formData.moduleName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      moduleName: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <datalist id="module-name-suggestions">
                  {moduleNames.map((mod) => (
                    <option key={mod} value={mod} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Explain what this permission allows..."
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
                    ? "Create Permission"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Roles Holding Permission Modal */}
      {viewingPermission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-gray-200 shadow-xl overflow-hidden">
            <div className="bg-orange-500 px-5 py-4 flex items-center justify-between text-white">
              <div>
                <h3 className="font-semibold text-base">
                  Roles with {viewingPermission.permissionCode}
                </h3>
                <p className="text-xs text-orange-100">
                  {viewingPermission.permissionName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingPermission(null)}
                className="text-orange-100 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 max-h-[55vh] overflow-y-auto">
              {loadingAssignedRoles ? (
                <p className="text-sm text-gray-500 text-center py-6">
                  Loading assigned roles...
                </p>
              ) : assignedRoles.length === 0 ? (
                <p className="text-sm text-gray-600 text-center py-6">
                  No roles currently have this permission assigned.
                </p>
              ) : (
                <div className="space-y-2">
                  {assignedRoles.map((r) => (
                    <div
                      key={r.roleId}
                      className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-gray-50"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {r.roleName}
                        </p>
                        <p className="text-xs text-gray-500">Role #{r.roleId}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setViewingPermission(null);
                          navigate(`/dashboard/role-permissions?roleId=${r.roleId}`);
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-md bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 cursor-pointer"
                      >
                        Configure
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingPermission(null)}
                className="px-4 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate Confirmation Modal */}
      {deletingPermission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full border border-gray-200 shadow-xl p-5">
            <h3 className="text-base font-bold text-gray-900">
              Deactivate Permission
            </h3>
            <p className="text-sm text-gray-600 mt-2">
              Are you sure you want to deactivate{" "}
              <span className="font-mono font-semibold text-orange-600">
                {deletingPermission.permissionCode}
              </span>
              ? Existing role-permission links are preserved, but this permission will no longer be active.
            </p>

            <div className="flex justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setDeletingPermission(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-gray-300 bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeactivateConfirm}
                disabled={submitting}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Deactivating..." : "Confirm Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
