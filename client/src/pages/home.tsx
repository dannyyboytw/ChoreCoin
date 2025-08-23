import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import UserSwitcher from "@/components/user-switcher";
import ParentDashboard from "@/components/parent-dashboard";
import KidDashboard from "@/components/kid-dashboard";
import JobCreationModal from "@/components/job-creation-modal";
import type { User } from "@shared/schema";

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'parent' | 'kid'>('parent');
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  // Fetch users from the API
  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  // Set initial user when users are loaded
  useEffect(() => {
    if (users.length > 0 && !currentUser) {
      const parentUser = users.find(u => u.role === 'parent');
      if (parentUser) {
        setCurrentUser(parentUser);
        setCurrentView('parent');
      } else if (users.length > 0) {
        const firstUser = users[0];
        setCurrentUser(firstUser);
        setCurrentView(firstUser.role);
      }
    }
  }, [users, currentUser]);

  const handleViewChange = (view: 'parent' | 'kid') => {
    setCurrentView(view);
    
    // Auto-switch to appropriate user based on view
    if (view === 'parent' && currentUser?.role === 'kid') {
      const parentUser = users.find(u => u.role === 'parent');
      if (parentUser) setCurrentUser(parentUser);
    } else if (view === 'kid' && currentUser?.role === 'parent') {
      const kidUser = users.find(u => u.role === 'kid');
      if (kidUser) setCurrentUser(kidUser);
    }
  };

  const handleUserChange = (user: User) => {
    setCurrentUser(user);
    setCurrentView(user.role);
  };

  // Show loading state while fetching users
  if (isLoading) {
    return (
      <div className="min-h-screen bg-softwhite flex items-center justify-center">
        <div className="text-friendlydark">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-softwhite" data-testid="page-home">
      <UserSwitcher 
        currentUser={currentUser}
        currentView={currentView}
        users={users}
        onViewChange={handleViewChange}
        onUserChange={handleUserChange}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'parent' ? (
          <ParentDashboard 
            onCreateJob={() => setIsJobModalOpen(true)} 
            currentUser={currentUser} 
          />
        ) : (
          currentUser && <KidDashboard currentUserId={currentUser.id} />
        )}
      </main>

      <JobCreationModal 
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
      />
    </div>
  );
}
