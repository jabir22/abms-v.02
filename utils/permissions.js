// Permission constants for the system
export const PERMISSIONS = {
  // User & Profile permissions
  VIEW_PROFILE: 'view_profile',
  EDIT_PROFILE: 'edit_profile',
  VIEW_ALL_PROFILES: 'view_all_profiles',
  
  // Role management
  CREATE_ROLE: 'create_role',
  EDIT_ROLE: 'edit_role',
  DELETE_ROLE: 'delete_role',
  ASSIGN_ROLE: 'assign_role',
  
  // User management
  CREATE_USER: 'create_user',
  EDIT_USER: 'edit_user',
  DELETE_USER: 'delete_user',
  VIEW_USERS: 'view_users',
  
  // Permission management
  ASSIGN_PERMISSION: 'assign_permission',
  
  // Settings & configuration
  MANAGE_SETTINGS: 'manage_settings',
  
  // Data access
  VIEW_REPORTS: 'view_reports',
  EXPORT_DATA: 'export_data',
  
  // Content management
  MANAGE_CONTENT: 'manage_content',
  
  // System administration
  VIEW_LOGS: 'view_logs',
  MANAGE_SYSTEM: 'manage_system'
};

// Default role permissions
export const DEFAULT_ROLE_PERMISSIONS = {
  owner: Object.values(PERMISSIONS), // Owner gets all permissions
  
  admin: [
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.VIEW_ALL_PROFILES,
    PERMISSIONS.CREATE_USER,
    PERMISSIONS.EDIT_USER,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.MANAGE_CONTENT,
    PERMISSIONS.VIEW_LOGS
  ],
  
  manager: [
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.MANAGE_CONTENT
  ],
  
  user: [
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE
  ]
};