import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertTriangle } from "lucide-react";

interface DeleteNoteModalProps {
  noteId: string;
  onClose: () => void;
  onNoteDeleted: () => void;
}

export default function DeleteNoteModal({ noteId, onClose, onNoteDeleted }: DeleteNoteModalProps) {
  const { toast } = useToast();

  const deleteNoteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/notes/${noteId}`);
    },
    onSuccess: () => {
      toast({
        title: "Anotação excluída com sucesso!",
        description: "A anotação foi removida da sua linha do tempo.",
      });
      onNoteDeleted();
    },
    onError: () => {
      toast({
        title: "Erro ao excluir anotação",
        description: "Ocorreu um erro ao excluir a anotação. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    deleteNoteMutation.mutate();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center flex-col text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <AlertTriangle className="text-red-600 w-6 h-6" />
            </div>
            <span>Excluir anotação?</span>
          </DialogTitle>
        </DialogHeader>

        <div className="text-center">
          <p className="text-sm text-gray-600 mb-6">
            Esta ação não pode ser desfeita. A anotação será removida permanentemente.
          </p>
          
          <div className="flex space-x-3">
            <Button 
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={deleteNoteMutation.isPending}
            >
              Cancelar
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDelete}
              className="flex-1"
              disabled={deleteNoteMutation.isPending}
            >
              {deleteNoteMutation.isPending ? "Excluindo..." : "Excluir"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
