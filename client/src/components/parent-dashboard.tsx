import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, TrendingUp, CheckCircle, Users, DollarSign, Eye, Edit, Trash2, UserPlus } from "lucide-react";
import KidManagementModal from "@/components/kid-management-modal";
import DeleteKidDialog from "@/components/delete-kid-dialog";
import type { User, Job } from "@shared/schema";

interface ParentDashboardProps {
  onCreateJob: () => void;
  currentUser: User | null;
}

export default function ParentDashboard({ onCreateJob, currentUser }: ParentDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isKidModalOpen, setIsKidModalOpen] = useState(false);
  const [editingKid, setEditingKid] = useState<User | undefined>(undefined);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingKid, setDeletingKid] = useState<User | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'available'>('all');

  const { data: kids = [], isLoading: kidsLoading } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ['/api/jobs'],
  });

  const approveJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const response = await apiRequest('PATCH', `/api/jobs/${jobId}/approve`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Job Approved! 🎉",
        description: "The allowance has been added to the child's balance.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve job. Please try again.",
        variant: "destructive",
      });
    }
  });

  const getKidName = (kidId: string) => {
    const kid = kids.find(k => k.id === kidId);
    return kid ? kid.name : 'Unknown';
  };

  const getKidIcon = (kidName: string) => {
    switch (kidName.toLowerCase()) {
      case 'nathan':
        return { emoji: '🥷', bgColor: 'bg-blue-500', borderColor: 'border-blue-200' };
      case 'isaac':
        return { emoji: '🥷', bgColor: 'bg-green-500', borderColor: 'border-green-200' };
      default:
        return { emoji: '👤', bgColor: 'bg-white', borderColor: '' };
    }
  };

  const getJobIcon = (category: string) => {
    switch (category) {
      case 'kitchen': return '🍽️';
      case 'bedroom': return '🛏️';
      case 'bathroom': return '🚿';
      case 'living': return '🛋️';
      case 'outdoor': return '🌳';
      case 'pets': return '🐕';
      default: return '📝';
    }
  };

  const formatDeadline = (deadline: string | Date) => {
    const date = new Date(deadline);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Due today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Due tomorrow';
    } else {
      return `Due ${date.toLocaleDateString()}`;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge className="bg-gray-100 text-gray-600">Available</Badge>;
      case 'claimed':
        return <Badge className="bg-coral text-white">In Progress</Badge>;
      case 'completed':
        return <Badge className="bg-sunny text-yellow-800">Pending Approval</Badge>;
      case 'approved':
        return <Badge className="bg-success text-white">Approved</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Kid management functions
  const handleAddKid = () => {
    setEditingKid(undefined);
    setIsKidModalOpen(true);
  };

  const handleEditKid = (kid: User) => {
    setEditingKid(kid);
    setIsKidModalOpen(true);
  };

  const handleDeleteKid = (kid: User) => {
    setDeletingKid(kid);
    setIsDeleteDialogOpen(true);
  };

  const closeKidModal = () => {
    setIsKidModalOpen(false);
    setEditingKid(undefined);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingKid(null);
  };

  // Filter users to only get kids
  const kidsOnly = kids.filter(user => user.role === 'kid');

  // Filter jobs based on active filter
  const getFilteredJobs = () => {
    switch (activeFilter) {
      case 'all':
        return jobs.filter(job => job.status !== 'approved'); // All non-approved jobs
      case 'pending':
        return jobs.filter(job => job.status === 'completed'); // Only completed jobs waiting for approval
      case 'available':
        return jobs.filter(job => job.status === 'available'); // Only available jobs
      default:
        return jobs;
    }
  };

  const filteredJobs = getFilteredJobs();

  // Calculate stats
  const activeJobs = jobs.filter(job => job.status === 'available' || job.status === 'claimed').length;
  const completedJobs = jobs.filter(job => job.status === 'approved').length;
  const totalEarned = kidsOnly.reduce((total, kid) => total + parseFloat(kid.balance || '0'), 0);
  const pendingApproval = jobs.filter(job => job.status === 'completed');

  if (kidsLoading || jobsLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-8" data-testid="dashboard-parent">
      {/* Welcome Section */}
      <Card className="bg-gradient-to-r from-coral to-mint rounded-2xl border-none">
        <CardContent className="p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Welcome back, {currentUser?.name || 'Parent'}! 👋</h2>
              <p className="text-white/90">Your family has completed {completedJobs} chores this week</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-coral/10 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-coral w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-friendlydark" data-testid="stat-active-jobs">{activeJobs}</p>
                <p className="text-sm text-gray-600">Active Jobs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-success w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-friendlydark" data-testid="stat-completed-jobs">{completedJobs}</p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-sunny/20 rounded-xl flex items-center justify-center">
                <DollarSign className="text-yellow-600 w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-friendlydark" data-testid="stat-total-earned">${totalEarned.toFixed(2)}</p>
                <p className="text-sm text-gray-600">Total Earned</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-mint/10 rounded-xl flex items-center justify-center">
                <Users className="text-mint w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-friendlydark" data-testid="stat-active-kids">{kidsOnly.length}</p>
                <p className="text-sm text-gray-600">Active Kids</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Section */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          onClick={onCreateJob}
          className="flex-1 bg-coral hover:bg-coral/90 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
          data-testid="button-create-job"
        >
          <Plus className="mr-2 w-5 h-5" />
          Create New Job
        </Button>
        <Button 
          variant="outline"
          className="flex-1 bg-mint hover:bg-mint/90 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl border-mint"
          data-testid="button-view-reports"
        >
          <TrendingUp className="mr-2 w-5 h-5" />
          View Reports
        </Button>
      </div>

      {/* Family Members */}
      <Card className="rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-friendlydark">Family Members</h3>
            <Button 
              onClick={handleAddKid}
              className="bg-mint hover:bg-mint/90 text-white font-semibold py-2 px-4 rounded-xl transition-all duration-200 hover:scale-105"
              data-testid="button-add-kid"
            >
              <UserPlus className="mr-2 w-4 h-4" />
              Add Kid
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {kidsOnly.map((kid, index) => {
              const kidJobs = jobs.filter(job => job.assignedTo === kid.id && (job.status === 'claimed' || job.status === 'completed'));
              const gradients = [
                'from-coral/5 to-mint/5',
                'from-mint/5 to-sunny/5', 
                'from-sunny/5 to-coral/5'
              ];
              const rings = ['border-coral/20', 'border-mint/20', 'border-sunny/20'];
              const colors = ['text-coral', 'text-mint', 'text-sunny'];
              const bgColors = ['bg-coral', 'bg-mint', 'bg-sunny'];
              const kidIcon = getKidIcon(kid.name);
              
              return (
                <div key={kid.id} className={`bg-gradient-to-br ${gradients[index % 3]} rounded-xl p-4 relative`} data-testid={`card-kid-${kid.id}`}>
                  <div className="absolute top-2 right-2 flex space-x-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEditKid(kid)}
                      className="p-1 h-auto text-gray-500 hover:text-friendlydark hover:bg-white/50"
                      data-testid={`button-edit-kid-${kid.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeleteKid(kid)}
                      className="p-1 h-auto text-gray-500 hover:text-red-600 hover:bg-white/50"
                      data-testid={`button-delete-kid-${kid.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center space-x-3 mb-4">
                    <div className={`w-12 h-12 border-2 rounded-full flex items-center justify-center ${
                      kidIcon.bgColor === 'bg-white' 
                        ? `${rings[index % 3]} bg-white` 
                        : `${kidIcon.borderColor} ${kidIcon.bgColor}`
                    }`}>
                      <span className="text-lg">{kidIcon.emoji}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-friendlydark" data-testid={`text-kid-name-${kid.id}`}>{kid.name}</p>
                      <p className="text-sm text-gray-600">Level {kid.level} Helper</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Balance:</span>
                      <span className="font-semibold text-success" data-testid={`text-kid-balance-${kid.id}`}>${kid.balance}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Active Jobs:</span>
                      <span className={`${bgColors[index % 3]} text-white text-xs px-2 py-1 rounded-full`} data-testid={`text-kid-active-jobs-${kid.id}`}>
                        {kidJobs.length}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active Jobs Management */}
      <Card className="rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-friendlydark">Active Jobs</h3>
            <div className="flex space-x-2">
              <Button 
                variant={activeFilter === 'all' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setActiveFilter('all')}
                className={activeFilter === 'all' ? 'bg-coral text-white' : 'text-gray-600'} 
                data-testid="filter-all"
              >
                All
              </Button>
              <Button 
                variant={activeFilter === 'pending' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setActiveFilter('pending')}
                className={activeFilter === 'pending' ? 'bg-coral text-white' : 'text-gray-600'} 
                data-testid="filter-pending"
              >
                Pending Approval ({pendingApproval.length})
              </Button>
              <Button 
                variant={activeFilter === 'available' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setActiveFilter('available')}
                className={activeFilter === 'available' ? 'bg-coral text-white' : 'text-gray-600'} 
                data-testid="filter-available"
              >
                Available
              </Button>
            </div>
          </div>
          
          <div className="space-y-4">
            {filteredJobs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {jobs.length === 0 
                    ? "No jobs created yet. Click \"Create New Job\" to get started!" 
                    : `No ${activeFilter === 'all' ? 'active' : activeFilter === 'pending' ? 'pending approval' : 'available'} jobs found.`
                  }
                </p>
              </div>
            ) : (
              filteredJobs.map((job) => (
                <div key={job.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow" data-testid={`card-job-${job.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-coral/10 rounded-xl flex items-center justify-center">
                        <span className="text-lg">{getJobIcon(job.category)}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-friendlydark" data-testid={`text-job-title-${job.id}`}>{job.title}</h4>
                        <p className="text-sm text-gray-600" data-testid={`text-job-description-${job.id}`}>{job.description}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          {job.assignedTo && (
                            <span className="text-sm text-gray-500">
                              👤 {getKidName(job.assignedTo)}
                            </span>
                          )}
                          <span className="text-sm text-gray-500" data-testid={`text-job-deadline-${job.id}`}>
                            🕒 {formatDeadline(job.deadline)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-lg font-bold text-success" data-testid={`text-job-payment-${job.id}`}>${job.payment}</p>
                        <div data-testid={`badge-job-status-${job.id}`}>
                          {getStatusBadge(job.status || 'available')}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {job.status === 'completed' && (
                          <Button 
                            size="sm"
                            onClick={() => approveJobMutation.mutate(job.id)}
                            disabled={approveJobMutation.isPending}
                            className="bg-success hover:bg-success/90 text-white font-medium transition-colors"
                            data-testid={`button-approve-job-${job.id}`}
                          >
                            <CheckCircle className="mr-1 w-4 h-4" />
                            {approveJobMutation.isPending ? 'Approving...' : 'Approve'}
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-gray-600"
                          data-testid={`button-view-job-${job.id}`}
                        >
                          <Eye className="mr-1 w-4 h-4" />
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kid Management Modal */}
      <KidManagementModal 
        isOpen={isKidModalOpen}
        onClose={closeKidModal}
        kid={editingKid}
      />

      {/* Delete Kid Dialog */}
      <DeleteKidDialog 
        isOpen={isDeleteDialogOpen}
        onClose={closeDeleteDialog}
        kid={deletingKid}
      />
    </div>
  );
}
