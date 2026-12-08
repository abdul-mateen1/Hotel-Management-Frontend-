import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ShieldCheck,
  KeyRound,
  Search,
  RefreshCw,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Users,
  CheckSquare,
  Square,
  X,
} from "lucide-react";
import { getRoles } from "@/services/rolesService";
import { getPermissions } from "@/services/permissionsService";
import {
  getPermissionsByRole,
  assignPermissionsToRole,
} from "@/services/rolePermissionsService";
import { useAuth } from "@/context/AuthContext";
import { extractApiError } from "@/lib/utils";

export default function RolePermissionsManagement() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, refreshAccess } = useAuth();

  const [roles, setRoles] = useState([]);
  const [allActivePermissions, setAllActivePermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(() => {
    const param = Number(searchParams.get("roleId"));
    return Number.isFinite(param) && param > 0 ? param : null;
  });

  // Permission IDs currently saved on backend vs currently checked in UI
  const [savedPermissionIds, setSavedPermissionIds] = useState([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState([]);
  const [inactiveAssignedPermissions, setInactiveAssignedPermissions] = useState([]);

  const [roleSearch, setRoleSearch] = useState("");
  const [permSearch, setPermSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");

  const [loadingBase, setLoadingBase] = useState(false);
  const [loadingRolePerms, setLoadingRolePerms] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Load all roles + all active permissions
  const loadBaseData = useCallback(async () => {
    setLoadingBase(true);
    setError("");
    try {
      const [rolesRes, permsRes] = await Promise.all([
        getRoles(true),
        getPermissions(false),
      ]);

      const rolesList = Array.isArray(rolesRes.data) ? rolesRes.data : [];
      const permsList = Array.isArray(permsRes.data) ? permsRes.data : [];

      setRoles(rolesList);
      setAllActivePermissions(permsList);

      setSelectedRoleId((prevId) => {
        if (prevId && rolesList.some((r) => r.roleId === prevId)) {
          return prevId;
        }
        const firstActive = rolesList.find((r) => r.isActive) || rolesList[0];
        return firstActive ? firstActive.roleId : null;
      });
    } catch (err) {
      setError(
        extractApiError(err, "Failed to load roles and permissions.")
      );
    } finally {
      setLoadingBase(false);
    }
  }, []);

  useEffect(() => {
    loadBaseData();
  }, [loadBaseData]);

  // Keep URL query param synced with selectedRoleId
  useEffect(() => {
    if (selectedRoleId) {
      setSearchParams({ roleId: String(selectedRoleId) }, { replace: true });
    }
  }, [selectedRoleId, setSearchParams]);

  // Load permissions currently assigned to the selected role
  const loadRolePermissions = useCallback(async (roleId) => {
    if (!roleId) {
      setSavedPermissionIds([]);
      setSelectedPermissionIds([]);
      setInactiveAssignedPermissions([]);
      return;
    }

    setLoadingRolePerms(true);
    setError("");
    try {
      const res = await getPermissionsByRole(roleId);
      const assigned = Array.isArray(res.data) ? res.data : [];
      const activeIds = assigned
        .filter((p) => p.isActive)
        .map((p) => p.permissionId);
      const inactiveList = assigned.filter((p) => !p.isActive);

      setSavedPermissionIds(activeIds);
      setSelectedPermissionIds(activeIds);
      setInactiveAssignedPermissions(inactiveList);
    } catch (err) {
      setError(
        extractApiError(err, "Failed to load permissions for selected role.")
      );
      setSavedPermissionIds([]);
      setSelectedPermissionIds([]);
      setInactiveAssignedPermissions([]);
    } finally {
      setLoadingRolePerms(false);
    }
  }, []);

  useEffect(() => {
    loadRolePermissions(selectedRoleId);
  }, [selectedRoleId, loadRolePermissions]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.roleId === selectedRoleId) || null,
    [roles, selectedRoleId]
  );

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.roleName?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q)
    );
  }, [roles, roleSearch]);

  const moduleNames = useMemo(() => {
    const set = new Set(
      allActivePermissions.map((p) => p.moduleName?.trim()).filter(Boolean)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allActivePermissions]);

  const filteredPermissions = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    return allActivePermissions.filter((perm) => {
      if (moduleFilter !== "ALL" && perm.moduleName !== moduleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        perm.permissionCode?.toLowerCase().includes(q) ||
        perm.permissionName?.toLowerCase().includes(q) ||
        perm.moduleName?.toLowerCase().includes(q) ||
        perm.description?.toLowerCase().includes(q)
      );
    });
  }, [allActivePermissions, permSearch, moduleFilter]);

  const groupedPermissions = useMemo(() => {
    const groups = new Map();
    for (const perm of filteredPermissions) {
      const mod = perm.moduleName || "General";
      if (!groups.has(mod)) groups.set(mod, []);
      groups.get(mod).push(perm);
    }
    return Array.from(groups.entries()).sort(([a], [b]) =>
      a.localeCompare(b)
    );
  }, [filteredPermissions]);

  const selectedSet = useMemo(
    () => new Set(selectedPermissionIds),
    [selectedPermissionIds]
  );

  const hasUnsavedChanges = useMemo(() => {
    if (savedPermissionIds.length !== selectedPermissionIds.length) return true;
    const savedSet = new Set(savedPermissionIds);
    return selectedPermissionIds.some((id) => !savedSet.has(id));
  }, [savedPermissionIds, selectedPermissionIds]);

  const togglePermission = (permissionId) => {
    setSuccessMsg("");
    setSelectedPermissionIds((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const toggleModuleAll = (permsInModule) => {
    setSuccessMsg("");
    const moduleIds = permsInModule.map((p) => p.permissionId);
    const allSelected = moduleIds.every((id) => selectedSet.has(id));

    setSelectedPermissionIds((prev) => {
      if (allSelected) {
        return prev.filter((id) => !moduleIds.includes(id));
      }
      const next = new Set(prev);
      moduleIds.forEach((id) => next.add(id));
      return Array.from(next);
    });
  };

  const handleSelectAllFiltered = () => {
    setSuccessMsg("");
    const next = new Set(selectedPermissionIds);
    filteredPermissions.forEach((p) => next.add(p.permissionId));
    setSelectedPermissionIds(Array.from(next));
  };

  const handleClearAll = () => {
    setSuccessMsg("");
    setSelectedPermissionIds([]);
  };

  const handleReset = () => {
    setSuccessMsg("");
    setSelectedPermissionIds(savedPermissionIds);
  };

  const handleSavePermissions = async () => {
    if (!selectedRoleId) return;
    setSaving(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await assignPermissionsToRole(
        selectedRoleId,
        selectedPermissionIds
      );

      const updated = Array.isArray(res.data?.assignedPermissions)
        ? res.data.assignedPermissions
        : [];
      const activeIds = updated
        .filter((p) => p.isActive)
        .map((p) => p.permissionId);

      setSavedPermissionIds(activeIds);
      setSelectedPermissionIds(activeIds);
      setInactiveAssignedPermissions(updated.filter((p) => !p.isActive));

      // If we just updated the role of the currently logged-in user, refresh AuthContext
      if (user?.roleId && Number(user.roleId) === Number(selectedRoleId)) {
        try {
          await refreshAccess();
        } catch {
          // Non-fatal: access will refresh on next page load
        }
      }

      setSuccessMsg(
        res.data?.message ||
          `Updated permissions for "${selectedRole?.roleName}" (${activeIds.length} assigned).`
      );
    } catch (err) {
      setError(
        extractApiError(err, "Failed to update role permissions.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full bg-gray-50 min-h-full p-4 sm:p-6 text-gray-800">
      {/* Page Header */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Role-Permissions Assignment
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Select a role, toggle the permissions it should grant, and save. Users assigned to that role automatically inherit these permissions.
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
            onClick={() => navigate("/dashboard/permissions")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-orange-500" />
            Manage Permissions
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard/users")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition cursor-pointer"
          >
            <Users className="w-4 h-4" />
            Assign Roles to Users
          </button>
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
            onClick={loadBaseData}
            className="text-xs font-semibold underline hover:text-red-900"
          >
            Reload
          </button>
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Panel: Role Selector */}
        <div className="lg:col-span-4 xl:col-span-3 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden h-fit">
          <div className="bg-orange-500 px-4 py-3 text-white flex items-center justify-between">
            <h2 className="font-semibold text-sm uppercase tracking-wider">
              1. Select Role
            </h2>
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
              {roles.length}
            </span>
          </div>

          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Filter roles..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="divide-y divide-gray-100 max-h-[520px] overflow-y-auto">
            {loadingBase ? (
              <div className="p-6 text-center text-sm text-gray-500">
                Loading roles...
              </div>
            ) : filteredRoles.length === 0 ? (
              <div className="p-6 text-center text-sm text-gray-500">
                No roles found.
              </div>
            ) : (
              filteredRoles.map((role) => {
                const isSelected = role.roleId === selectedRoleId;
                return (
                  <button
                    key={role.roleId}
                    type="button"
                    onClick={() => {
                      setSuccessMsg("");
                      setSelectedRoleId(role.roleId);
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-orange-50 border-l-4 border-l-orange-500"
                        : "hover:bg-gray-50 border-l-4 border-l-transparent"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-semibold truncate ${
                            isSelected ? "text-orange-700" : "text-gray-900"
                          }`}
                        >
                          {role.roleName}
                        </span>
                        {Number(user?.roleId) === Number(role.roleId) && (
                          <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-blue-50 text-blue-700 border border-blue-200">
                            Your Role
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {role.description || `Role #${role.roleId}`}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-medium rounded-full shrink-0 ${
                        role.isActive
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-gray-100 text-gray-500 border border-gray-300"
                      }`}
                    >
                      {role.isActive ? "Active" : "Inactive"}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Permission Matrix */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          {/* Selected Role Header Bar */}
          <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-gray-900">
                  {selectedRole
                    ? `2. Permissions for "${selectedRole.roleName}"`
                    : "2. Select a Role"}
                </h2>
                {hasUnsavedChanges && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                    Unsaved changes
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {selectedRole
                  ? `${selectedPermissionIds.length} of ${allActivePermissions.length} active permissions selected`
                  : "Choose a role from the left list to view or edit its permissions."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                disabled={!hasUnsavedChanges || saving || !selectedRoleId}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleSavePermissions}
                disabled={!selectedRoleId || saving || loadingRolePerms}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? "Saving..." : "Save Role Permissions"}
              </button>
            </div>
          </div>

          {/* Inactive Role / Inactive Assigned Permission Notices */}
          {selectedRole && !selectedRole.isActive && (
            <div className="mx-5 mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              Note: This role is currently marked <strong>Inactive</strong>. Users cannot be newly assigned to inactive roles until reactivated in Roles Management.
            </div>
          )}

          {inactiveAssignedPermissions.length > 0 && (
            <div className="mx-5 mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              <strong>Notice:</strong> This role currently has{" "}
              {inactiveAssignedPermissions.length} inactive permission(s) (
              {inactiveAssignedPermissions.map((p) => p.permissionCode).join(", ")}
              ). Saving will keep only active selected permissions.
            </div>
          )}

          {/* Filter & Bulk Controls */}
          <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                  placeholder="Search permissions..."
                  className="w-full pl-9 pr-8 py-1.5 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                {permSearch && (
                  <button
                    type="button"
                    onClick={() => setPermSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="bg-gray-50 border border-gray-300 text-gray-800 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="ALL">All Modules ({moduleNames.length})</option>
                {moduleNames.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAllFiltered}
                disabled={!selectedRoleId || filteredPermissions.length === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5 text-orange-500" />
                Select Visible
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={!selectedRoleId || selectedPermissionIds.length === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 text-gray-500" />
                Clear All
              </button>
              <button
                type="button"
                onClick={() => loadRolePermissions(selectedRoleId)}
                disabled={!selectedRoleId || loadingRolePerms}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    loadingRolePerms ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Permissions Grouped by Module */}
          <div className="p-5 space-y-5 max-h-[600px] overflow-y-auto">
            {!selectedRoleId ? (
              <div className="text-center py-12 text-sm text-gray-500">
                Select a role on the left to manage its permissions.
              </div>
            ) : loadingBase || loadingRolePerms ? (
              <div className="text-center py-12 text-sm text-gray-500">
                Loading permissions...
              </div>
            ) : groupedPermissions.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-500">
                {allActivePermissions.length === 0
                  ? "No active permissions exist yet. Create permissions first in Permissions Management."
                  : "No permissions match your current search/module filter."}
              </div>
            ) : (
              groupedPermissions.map(([moduleName, perms]) => {
                const selectedInModule = perms.filter((p) =>
                  selectedSet.has(p.permissionId)
                ).length;
                const allInModuleSelected =
                  perms.length > 0 && selectedInModule === perms.length;

                return (
                  <div
                    key={moduleName}
                    className="rounded-xl border border-gray-200 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">
                          {moduleName}
                        </span>
                        <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-white border border-gray-300 text-gray-700">
                          {selectedInModule}/{perms.length} selected
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleModuleAll(perms)}
                        className="text-xs font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
                      >
                        {allInModuleSelected ? "Deselect Module" : "Select All"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-white">
                      {perms.map((perm) => {
                        const checked = selectedSet.has(perm.permissionId);
                        return (
                          <label
                            key={perm.permissionId}
                            className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer select-none ${
                              checked
                                ? "border-orange-400 bg-orange-50/70"
                                : "border-gray-200 bg-white hover:bg-gray-50"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                togglePermission(perm.permissionId)
                              }
                              className="mt-0.5 w-4 h-4 accent-orange-500 rounded cursor-pointer shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-gray-900">
                                  {perm.permissionName}
                                </span>
                                <span className="px-1.5 py-0.5 text-[11px] font-mono rounded bg-gray-100 border border-gray-200 text-gray-700">
                                  {perm.permissionCode}
                                </span>
                              </div>
                              {perm.description && (
                                <p className="text-xs text-gray-500 mt-1">
                                  {perm.description}
                                </p>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
