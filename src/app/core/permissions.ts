import { Injectable, inject } from '@angular/core';
import { AuthEngine, User } from '../engines/auth.engine';

export type Permission = 
  | 'VIEW_DASHBOARD'
  | 'MANAGE_FLEET'
  | 'MANAGE_DRIVERS'
  | 'MANAGE_CARGO'
  | 'MANAGE_FINANCE'
  | 'MANAGE_SETTINGS'
  | 'VIEW_REPORTS'
  | 'MANAGE_MAINTENANCE'
  | 'MANAGE_STOCK';

const ROLE_PERMISSIONS: Record<User['role'], Permission[]> = {
  Admin: [
    'VIEW_DASHBOARD', 'MANAGE_FLEET', 'MANAGE_DRIVERS', 'MANAGE_CARGO', 
    'MANAGE_FINANCE', 'MANAGE_SETTINGS', 'VIEW_REPORTS', 'MANAGE_MAINTENANCE', 'MANAGE_STOCK'
  ],
  Manager: [
    'VIEW_DASHBOARD', 'MANAGE_FLEET', 'MANAGE_DRIVERS', 'MANAGE_CARGO', 
    'VIEW_REPORTS', 'MANAGE_MAINTENANCE', 'MANAGE_STOCK'
  ],
  Operator: [
    'VIEW_DASHBOARD', 'MANAGE_CARGO', 'MANAGE_STOCK'
  ]
};

@Injectable({
  providedIn: 'root'
})
export class PermissionsService {
  private auth = inject(AuthEngine);

  hasPermission(permission: Permission): boolean {
    const user = this.auth.session().user;
    if (!user) return false;
    
    const permissions = ROLE_PERMISSIONS[user.role];
    return permissions.includes(permission);
  }
}
