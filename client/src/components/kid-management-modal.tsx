import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { X } from "lucide-react";
import type { User } from "@shared/schema";

interface KidManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  kid?: User; // If provided, we're editing; if not, we're adding
}

export default function KidManagementModal({ isOpen, onClose, kid }: KidManagementModalProps) {
  const [name, setName] = useState(kid?.name || '');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const isEditing = !!kid;

  const mutation = useMutation({
    mutationFn: async (kidName: string) => {
      if (isEditing && kid) {
        const response = await apiRequest('PATCH', `/api/users/${kid.id}`, {
          name: kidName
        });
        return response.json();
      } else {
        const response = await apiRequest('POST', '/api/users', {
          name: kidName,
          role: 'kid'
        });
        return response.json();
      }
    },
    onSuccess: () => {
      toast({
        title: isEditing ? "Kid Updated! 🎉" : "Kid Added! 🎉",
        description: isEditing 
          ? `${name}'s information has been updated.`
          : `${name} has been added to the family.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      onClose();
      setName('');
    },
    onError: () => {
      toast({
        title: "Error",
        description: `Failed to ${isEditing ? 'update' : 'add'} kid. Please try again.`,
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a name for the kid.",
        variant: "destructive",
      });
      return;
    }

    mutation.mutate(name.trim());
  };

  const handleClose = () => {
    setName(kid?.name || '');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-white rounded-2xl p-6 w-full max-w-md" data-testid="modal-kid-management" aria-describedby="kid-management-description">
        <DialogHeader className="flex justify-between items-center mb-6">
          <DialogTitle className="text-xl font-bold text-friendlydark">
            {isEditing ? `Edit ${kid?.name}` : 'Add New Kid'}
          </DialogTitle>
          <p id="kid-management-description" className="sr-only">
            {isEditing ? 'Edit the name of an existing family kid member.' : 'Add a new kid to the family with their name.'}
          </p>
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
        
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="form-kid-management">
          <div>
            <Label className="block text-sm font-semibold text-friendlydark mb-2">Kid's Name</Label>
            <Input
              type="text"
              placeholder="e.g., Alex, Emma, Jake"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral/20 focus:border-coral"
              required
              data-testid="input-kid-name"
            />
          </div>
          
          <div className="flex space-x-3 mt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold py-3 px-6 rounded-xl transition-colors"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={mutation.isPending}
              className="flex-1 bg-coral hover:bg-coral/90 text-white font-semibold py-3 px-6 rounded-xl transition-all hover:scale-105 disabled:opacity-50"
              data-testid="button-save-kid"
            >
              {mutation.isPending 
                ? (isEditing ? 'Updating...' : 'Adding...') 
                : (isEditing ? 'Update Kid' : 'Add Kid')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}