import { Button } from "@/components/ui/button";
import { Home, User, Users } from "lucide-react";

interface User {
  id: string;
  name: string;
  role: 'parent' | 'kid';
}

interface UserSwitcherProps {
  currentUser: User | null;
  currentView: 'parent' | 'kid';
  onViewChange: (view: 'parent' | 'kid') => void;
  onUserChange: (user: User) => void;
}

const sampleUsers: User[] = [
  { id: 'parent-1', name: 'Sarah Johnson', role: 'parent' },
  { id: 'kid-1', name: 'Alex', role: 'kid' },
  { id: 'kid-2', name: 'Emma', role: 'kid' },
  { id: 'kid-3', name: 'Jake', role: 'kid' },
];

export default function UserSwitcher({ currentUser, currentView, onViewChange, onUserChange }: UserSwitcherProps) {
  return (
    <header className="bg-white shadow-sm border-b-2 border-coral/10" data-testid="header-navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-coral to-mint rounded-lg flex items-center justify-center">
                <Home className="text-white w-4 h-4" />
              </div>
              <h1 className="text-xl font-bold text-friendlydark">ChoreChamp</h1>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* View Switcher */}
            <div className="flex bg-gray-100 rounded-xl p-1" data-testid="view-switcher">
              <Button
                variant={currentView === 'parent' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onViewChange('parent')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  currentView === 'parent' 
                    ? 'bg-coral text-white shadow-sm hover:bg-coral/90' 
                    : 'text-gray-600 hover:text-coral hover:bg-transparent'
                }`}
                data-testid="button-parent-view"
              >
                <User className="mr-2 w-4 h-4" />
                Parent View
              </Button>
              <Button
                variant={currentView === 'kid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onViewChange('kid')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  currentView === 'kid' 
                    ? 'bg-coral text-white shadow-sm hover:bg-coral/90' 
                    : 'text-gray-600 hover:text-coral hover:bg-transparent'
                }`}
                data-testid="button-kid-view"
              >
                <Users className="mr-2 w-4 h-4" />
                Kid View
              </Button>
            </div>
            
            {/* User Profile Section */}
            <div className="flex items-center space-x-3">
              <select 
                value={currentUser?.id || ''} 
                onChange={(e) => {
                  const user = sampleUsers.find(u => u.id === e.target.value);
                  if (user) onUserChange(user);
                }}
                className="text-sm font-semibold text-friendlydark bg-transparent border-none focus:outline-none cursor-pointer"
                data-testid="select-current-user"
              >
                {sampleUsers.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
