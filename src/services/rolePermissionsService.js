import api from './api';

// Get all permissions assigned to a specific role
export const getPermissionsByRole = (roleId) =>
  api.get(`RolePermissions/role/${roleId}`);

// Get all roles that currently have a specific permission
export const getRolesByPermission = (permissionId) =>
  api.get(`RolePermissions/permission/${permissionId}`);

// Replace the full set of active permissions assigned to a role
export const assignPermissionsToRole = (roleId, permissionIds) =>
  api.put(`RolePermissions/role/${roleId}`, { permissionIds });
