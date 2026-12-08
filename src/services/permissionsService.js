import api from './api';

// Get requests
export const getPermissions = (includeInactive = false) =>
  api.get('Permissions', { params: { includeInactive } });

export const getPermissionById = (id) => api.get(`Permissions/${id}`);

// Post requests
export const createPermission = (permissionData) =>
  api.post('Permissions', permissionData);

// Put requests
export const updatePermission = (id, permissionData) =>
  api.put(`Permissions/${id}`, permissionData);

// Delete requests (soft-deactivates permission)
export const deletePermission = (id) => api.delete(`Permissions/${id}`);
