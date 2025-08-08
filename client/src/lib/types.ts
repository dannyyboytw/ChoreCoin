export interface UserRole {
  id: string;
  name: string;
  role: 'parent' | 'kid';
}

export interface AppState {
  currentUser: UserRole | null;
  currentView: 'parent' | 'kid';
}
