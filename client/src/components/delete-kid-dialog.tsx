import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

interface DeleteKidDialogProps {
  isOpen: boolean;
  onClose: () => void;
  kid: User | null;
}

export default function DeleteKidDialog({ isOpen, onClose, kid }: DeleteKidDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async (kidId: string) => {
      const response = await apiRequest('DELETE', `/api/users/${kidId}`, {});
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Kid Removed 👋",
        description: `${kid?.name} has been removed from the family.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove kid. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleDelete = () => {
    if (kid) {
      deleteMutation.mutate(kid.id);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="bg-white rounded-2xl" data-testid="dialog-delete-kid">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-bold text-friendlydark">
            Remove {kid?.name}?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600">
            Are you sure you want to remove {kid?.name} from the family? This action cannot be undone and will also remove all their active jobs and progress.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex space-x-3 mt-6">
          <AlertDialogCancel 
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold py-3 px-6 rounded-xl transition-colors"
            data-testid="button-cancel-delete"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-xl transition-all hover:scale-105 disabled:opacity-50"
            data-testid="button-confirm-delete"
          >
            {deleteMutation.isPending ? 'Removing...' : 'Remove Kid'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}