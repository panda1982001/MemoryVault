import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertNoteSchema, type Table } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { formatDateForInput } from "@/lib/date-utils";
import { PlusCircle, Save } from "lucide-react";
import { z } from "zod";

const formSchema = insertNoteSchema.extend({
  date: z.string().min(1, "Data é obrigatória"),
});

type FormData = z.infer<typeof formSchema>;

interface NoteFormProps {
  selectedTableId: string | null;
  onNoteCreated: () => void;
}

export default function NoteForm({ selectedTableId, onNoteCreated }: NoteFormProps) {
  const { toast } = useToast();

  const { data: tables = [] } = useQuery<Table[]>({
    queryKey: ["/api/tables"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      date: formatDateForInput(new Date()),
      context: "",
      hasReminder: false,
      tableId: selectedTableId,
    },
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const tableId = selectedTableId || (data.tableId === "none" ? null : data.tableId);
      const response = await apiRequest("POST", "/api/notes", {
        ...data,
        tableId,
        date: new Date(data.date).toISOString(),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Anotação criada com sucesso!",
        description: "A anotação foi adicionada à sua linha do tempo.",
      });
      form.reset({
        name: "",
        date: formatDateForInput(new Date()),
        context: "",
        hasReminder: false,
      });
      onNoteCreated();
    },
    onError: () => {
      toast({
        title: "Erro ao criar anotação",
        description: "Ocorreu um erro ao salvar a anotação. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createNoteMutation.mutate(data);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
          <PlusCircle className="text-primary mr-2 w-5 h-5" />
          Nova Anotação
        </h2>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {!selectedTableId && (
              <FormField
                control={form.control}
                name="tableId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tabela</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma tabela (opcional)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Sem tabela específica</SelectItem>
                        {tables.map((table) => (
                          <SelectItem key={table.id} value={table.id}>
                            <div className="flex items-center space-x-2">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: table.color }}
                              />
                              <span>{table.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da pessoa</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome da pessoa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="context"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Anote para quem é</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Descreva o contexto..." 
                      rows={4} 
                      className="resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="hasReminder"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value || false}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm text-gray-700">
                      Definir lembrete para esta data
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full"
              disabled={createNoteMutation.isPending}
            >
              <Save className="mr-2 w-4 h-4" />
              {createNoteMutation.isPending ? "Salvando..." : "Salvar Anotação"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
