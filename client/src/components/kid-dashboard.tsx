import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Clock, Star, Zap, Heart, Target } from "lucide-react";
import type { User, Job } from "@shared/schema";

interface KidDashboardProps {
  currentUserId: string;
}

export default function KidDashboard({ currentUserId }: KidDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery<User>({
    queryKey: ['/api/users', currentUserId],
  });

  const { data: availableJobs = [], isLoading: availableJobsLoading } = useQuery<Job[]>({
    queryKey: ['/api/jobs/status/available'],
  });

  const { data: myJobs = [], isLoading: myJobsLoading } = useQuery<Job[]>({
    queryKey: ['/api/jobs/user', currentUserId],
    enabled: !!currentUserId,
  });

  // Filter active jobs (claimed or waiting for approval) and completed jobs
  const activeJobs = myJobs.filter(job => job.status === 'claimed' || job.status === 'completed');
  const completedJobs = myJobs.filter(job => job.status === 'approved');

  const claimJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const response = await apiRequest('PATCH', `/api/jobs/${jobId}/claim`, {
        userId: currentUserId
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Job Claimed! 🎯",
        description: "Great! You can now start working on this task.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/status/available'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/user', currentUserId] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to claim job. Please try again.",
        variant: "destructive",
      });
    }
  });

  const completeJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const response = await apiRequest('PATCH', `/api/jobs/${jobId}/complete`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Job Completed! 🎉",
        description: "Awesome work! Waiting for parent approval.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs/user', currentUserId] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark job as complete. Please try again.",
        variant: "destructive",
      });
    }
  });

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

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'kitchen': return 'border-coral hover:border-coral';
      case 'pets': return 'border-mint hover:border-mint';
      case 'living': return 'border-sunny hover:border-sunny';
      case 'bedroom': return 'border-purple-400 hover:border-purple-400';
      default: return 'border-gray-200 hover:border-coral';
    }
  };

  const getCategoryButtonColor = (category: string) => {
    switch (category) {
      case 'kitchen': return 'bg-coral hover:bg-coral/90';
      case 'pets': return 'bg-mint hover:bg-mint/90';
      case 'living': return 'bg-sunny hover:bg-yellow-500';
      case 'bedroom': return 'bg-purple-500 hover:bg-purple-600';
      default: return 'bg-coral hover:bg-coral/90';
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

  const getDifficulty = (payment: string) => {
    const amount = parseFloat(payment);
    if (amount < 5) return 'Super Easy • 5 mins';
    if (amount < 8) return 'Easy • 15 mins';
    if (amount < 12) return 'Medium • 25 mins';
    return 'Hard • 45 mins';
  };

  if (!currentUser) {
    return <div className="flex items-center justify-center h-64">Loading user...</div>;
  }

  const achievements = [
    { id: 'week-warrior', name: 'Week Warrior', description: '5 jobs completed', icon: Star, color: 'from-coral to-coral/80' },
    { id: 'speed-demon', name: 'Speed Demon', description: 'Job in under 30min', icon: Zap, color: 'from-mint to-mint/80' },
    { id: 'helper-hero', name: 'Helper Hero', description: '10 perfect scores', icon: Heart, color: 'from-sunny to-yellow-500' }
  ];

  return (
    <div className="space-y-8" data-testid="dashboard-kid">
      {/* Kid Profile Header */}
      <Card className="bg-gradient-to-r from-coral via-mint to-sunny rounded-2xl border-none">
        <CardContent className="p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full border-4 border-white/20 bg-white/10 flex items-center justify-center">
                <span className="text-2xl">👤</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1" data-testid="text-kid-greeting">Hey {currentUser.name}! 🎯</h2>
                <p className="text-white/90">Level {currentUser.level} Super Helper</p>
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-24 bg-white/20 rounded-full h-2">
                    <div className="bg-white h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                  <span className="text-sm">75% to Level {parseInt(currentUser.level || '1') + 1}!</span>
                </div>
              </div>
            </div>
            <div className="text-center">
              <Card className="bg-white/20 rounded-2xl border-none">
                <CardContent className="p-4">
                  <p className="text-3xl font-bold" data-testid="text-kid-balance">${currentUser.balance}</p>
                  <p className="text-sm text-white/80">Your Balance</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievement Badges */}
      <Card className="rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold text-friendlydark mb-4">Recent Achievements 🏆</h3>
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {achievements.map((achievement) => {
              const IconComponent = achievement.icon;
              return (
                <div 
                  key={achievement.id}
                  className={`flex-shrink-0 bg-gradient-to-br ${achievement.color} rounded-xl p-4 text-white text-center min-w-[120px]`}
                  data-testid={`badge-achievement-${achievement.id}`}
                >
                  <IconComponent className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm font-semibold">{achievement.name}</p>
                  <p className="text-xs opacity-80">{achievement.description}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Available Jobs */}
      <Card className="rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-friendlydark">Available Jobs 🎯</h3>
            <Badge className="bg-coral text-white" data-testid="badge-new-jobs">
              {availableJobs.length} New Jobs
            </Badge>
          </div>
          
          {availableJobsLoading ? (
            <div className="text-center py-8">Loading available jobs...</div>
          ) : availableJobs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No jobs available right now. Check back later!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableJobs.map((job) => (
                <div 
                  key={job.id}
                  className={`border-2 ${getCategoryColor(job.category)} rounded-2xl p-4 hover:shadow-lg cursor-pointer transition-all duration-200`}
                  data-testid={`card-available-job-${job.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-coral/10 rounded-xl flex items-center justify-center">
                        <span className="text-lg">{getJobIcon(job.category)}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-friendlydark" data-testid={`text-job-title-${job.id}`}>{job.title}</h4>
                        <p className="text-sm text-gray-600">{getDifficulty(job.payment)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-success" data-testid={`text-job-payment-${job.id}`}>${job.payment}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4" data-testid={`text-job-description-${job.id}`}>{job.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500" data-testid={`text-job-deadline-${job.id}`}>{formatDeadline(job.deadline)}</span>
                    </div>
                    <Button 
                      onClick={() => claimJobMutation.mutate(job.id)}
                      disabled={claimJobMutation.isPending}
                      className={`${getCategoryButtonColor(job.category)} text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105`}
                      data-testid={`button-claim-job-${job.id}`}
                    >
                      {claimJobMutation.isPending ? 'Claiming...' : 'Claim Job!'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* My Active Jobs */}
      <Card className="rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <h3 className="text-xl font-bold text-friendlydark mb-6">My Active Jobs 🚀</h3>
          
          {myJobsLoading ? (
            <div className="text-center py-8">Loading your jobs...</div>
          ) : activeJobs.length === 0 ? (
            <div className="text-center py-8">
              <Target className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No active jobs yet. Claim some jobs above to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeJobs.map((job) => (
                <div 
                  key={job.id} 
                  className={`rounded-2xl p-4 border ${
                    job.status === 'completed' 
                      ? 'bg-gradient-to-r from-mint/5 to-mint/10 border-mint/20' 
                      : 'bg-gradient-to-r from-coral/5 to-coral/10 border-coral/20'
                  }`}
                  data-testid={`card-my-job-${job.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 ${job.status === 'completed' ? 'bg-mint/20' : 'bg-coral/20'} rounded-xl flex items-center justify-center`}>
                        <span className="text-lg">{getJobIcon(job.category)}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-friendlydark" data-testid={`text-my-job-title-${job.id}`}>{job.title}</h4>
                        <p className="text-sm text-gray-600" data-testid={`text-my-job-description-${job.id}`}>{job.description}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className={`text-sm font-medium ${job.status === 'completed' ? 'text-mint' : 'text-coral'}`}>
                            💰 ${job.payment}
                          </span>
                          <span className="text-sm text-gray-500">
                            🕒 {formatDeadline(job.deadline)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-3">
                      {job.status === 'claimed' ? (
                        <Button 
                          onClick={() => completeJobMutation.mutate(job.id)}
                          disabled={completeJobMutation.isPending}
                          className="bg-success hover:bg-success/90 text-white px-6 py-2 rounded-xl font-semibold transition-all hover:scale-105"
                          data-testid={`button-complete-job-${job.id}`}
                        >
                          <CheckCircle className="mr-2 w-4 h-4" />
                          {completeJobMutation.isPending ? 'Submitting...' : 'Mark Complete'}
                        </Button>
                      ) : job.status === 'completed' ? (
                        <Badge className="bg-sunny text-yellow-800 px-3 py-2 rounded-xl text-sm font-semibold" data-testid={`badge-waiting-approval-${job.id}`}>
                          ⏳ Waiting for Approval
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completed Jobs */}
      <Card className="rounded-2xl shadow-sm border border-gray-100">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-friendlydark">Completed Jobs 🏆</h3>
            <Badge className="bg-success text-white" data-testid="badge-completed-count">
              {completedJobs.length} Completed
            </Badge>
          </div>
          
          {myJobsLoading ? (
            <div className="text-center py-8">Loading completed jobs...</div>
          ) : completedJobs.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No completed jobs yet. Keep working to see your achievements here!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedJobs.map((job) => (
                <div 
                  key={job.id}
                  className="bg-gradient-to-br from-success/5 to-success/10 border border-success/20 rounded-2xl p-4"
                  data-testid={`card-completed-job-${job.id}`}
                >
                  <div className="flex items-start space-x-3 mb-3">
                    <div className="w-12 h-12 bg-success/20 rounded-xl flex items-center justify-center">
                      <span className="text-lg">{getJobIcon(job.category)}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-friendlydark" data-testid={`text-completed-job-title-${job.id}`}>{job.title}</h4>
                      <p className="text-sm text-gray-600" data-testid={`text-completed-job-description-${job.id}`}>{job.description}</p>
                    </div>
                    <div className="flex flex-col items-end">
                      <p className="text-xl font-bold text-success" data-testid={`text-completed-job-payment-${job.id}`}>${job.payment}</p>
                      <Badge className="bg-success/20 text-success text-xs px-2 py-1 rounded-full" data-testid={`badge-approved-${job.id}`}>
                        ✅ Approved
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span data-testid={`text-completed-job-deadline-${job.id}`}>
                      🕒 Completed: {job.completedAt ? new Date(job.completedAt).toLocaleDateString() : 'Recently'}
                    </span>
                    <span className="text-success font-medium">
                      🎉 Earned!
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
