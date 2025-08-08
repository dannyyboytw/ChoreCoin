import { useState } from "react";
import UserSwitcher from "@/components/user-switcher";
import ParentDashboard from "@/components/parent-dashboard";
import KidDashboard from "@/components/kid-dashboard";
import JobCreationModal from "@/components/job-creation-modal";

interface User {
  id: string;
  name: string;
  role: 'parent' | 'kid';
}

const initialUsers: User[] = [
  { id: 'parent-1', name: 'Sarah Johnson', role: 'parent' },
  { id: 'kid-1', name: 'Alex', role: 'kid' },
  { id: 'kid-2', name: 'Emma', role: 'kid' },
  { id: 'kid-3', name: 'Jake', role: 'kid' },
];

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User>(initialUsers[0]);
  const [currentView, setCurrentView] = useState<'parent' | 'kid'>('parent');
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  const handleViewChange = (view: 'parent' | 'kid') => {
    setCurrentView(view);
    
    // Auto-switch to appropriate user based on view
    if (view === 'parent' && currentUser.role === 'kid') {
      const parentUser = initialUsers.find(u => u.role === 'parent');
      if (parentUser) setCurrentUser(parentUser);
    } else if (view === 'kid' && currentUser.role === 'parent') {
      const kidUser = initialUsers.find(u => u.role === 'kid');
      if (kidUser) setCurrentUser(kidUser);
    }
  };

  const handleUserChange = (user: User) => {
    setCurrentUser(user);
    setCurrentView(user.role);
  };

  return (
    <div className="min-h-screen bg-softwhite" data-testid="page-home">
      <UserSwitcher 
        currentUser={currentUser}
        currentView={currentView}
        onViewChange={handleViewChange}
        onUserChange={handleUserChange}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'parent' ? (
          <ParentDashboard onCreateJob={() => setIsJobModalOpen(true)} />
        ) : (
          <KidDashboard currentUserId={currentUser.id} />
        )}
      </main>

      <JobCreationModal 
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
      />
    </div>
  );
}
