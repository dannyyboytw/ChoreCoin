import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { X } from "lucide-react";

interface JobCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface JobForm {
  title: string;
  description: string;
  payment: string;
  deadline: string;
  category: string;
}

export default function JobCreationModal({ isOpen, onClose }: JobCreationModalProps) {
  const [formData, setFormData] = useState<JobForm>({
    title: '',
    description: '',
    payment: '',
    deadline: '',
    category: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createJobMutation = useMutation({
    mutationFn: async (data: JobForm) => {
      const response = await apiRequest('POST', '/api/jobs', {
        ...data,
        payment: data.payment,
        deadline: data.deadline, // Send as string, schema will transform it
        createdBy: 'parent-1' // TODO: Get from current user context
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Job Created!",
        description: "Your new chore has been posted for the kids.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      onClose();
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create job. Please try again.",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      payment: '',
      deadline: '',
      category: ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.payment || !formData.deadline || !formData.category) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields before creating the job.",
        variant: "destructive",
      });
      return;
    }

    createJobMutation.mutate(formData);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-white rounded-2xl p-6 w-full max-w-md" data-testid="modal-job-creation" aria-describedby="job-creation-description">
        <DialogHeader className="flex justify-between items-center mb-6">
          <DialogTitle className="text-xl font-bold text-friendlydark">Create New Job</DialogTitle>
          <p id="job-creation-description" className="sr-only">Create a new household chore job with payment and deadline for family members to complete.</p>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 p-0 h-auto"
            data-testid="button-close-modal"
          >
            <X className="w-5 h-5" />
          </Button>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="form-create-job">
          <div>
            <Label className="block text-sm font-semibold text-friendlydark mb-2">Job Title</Label>
            <Input
              type="text"
              placeholder="e.g., Clean Kitchen"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral"
              required
              data-testid="input-job-title"
            />
          </div>
          
          <div>
            <Label className="block text-sm font-semibold text-friendlydark mb-2">Description</Label>
            <Textarea
              placeholder="Describe what needs to be done..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral h-24 resize-none"
              required
              data-testid="textarea-job-description"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-semibold text-friendlydark mb-2">Payment</Label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-400">$</span>
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.25"
                  min="0"
                  value={formData.payment}
                  onChange={(e) => setFormData({ ...formData, payment: e.target.value })}
                  className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral"
                  required
                  data-testid="input-job-payment"
                />
              </div>
            </div>
            
            <div>
              <Label className="block text-sm font-semibold text-friendlydark mb-2">Deadline</Label>
              <Input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral"
                required
                data-testid="input-job-deadline"
              />
            </div>
          </div>
          
          <div>
            <Label className="block text-sm font-semibold text-friendlydark mb-2">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral" data-testid="select-job-category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kitchen">🍽️ Kitchen</SelectItem>
                <SelectItem value="bedroom">🛏️ Bedroom</SelectItem>
                <SelectItem value="bathroom">🚿 Bathroom</SelectItem>
                <SelectItem value="living">🛋️ Living Room</SelectItem>
                <SelectItem value="outdoor">🌳 Outdoor</SelectItem>
                <SelectItem value="pets">🐕 Pet Care</SelectItem>
                <SelectItem value="other">📝 Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex space-x-3 mt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold py-3 px-6 rounded-xl transition-colors"
              data-testid="button-cancel-job"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createJobMutation.isPending}
              className="flex-1 bg-coral hover:bg-coral/90 text-white font-semibold py-3 px-6 rounded-xl transition-all hover:scale-105 disabled:opacity-50"
              data-testid="button-create-job"
            >
              {createJobMutation.isPending ? 'Creating...' : 'Create Job'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
