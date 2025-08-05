import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertTableSchema, type Table } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { FolderPlus, Edit, Trash2, Folder, Plus } from "lucide-react";
import { z } from "zod";

const formSchema = insertTableSchema;
type FormData = z.infer<typeof formSchema>;

interface TableManagerProps {
  selectedTableId: string | null;
  onTableSelect: (tableId: string | null) => void;
}

export default function TableManager({ selectedTableId, onTableSelect }: TableManagerProps) {
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);

  const { data: tables = [], isLoading } = useQuery<Table[]>({
    queryKey: ["/api/tables"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      color: "#3B82F6",
    },
  });

  useEffect(() => {
    if (editingTable) {
      form.reset({
        name: editingTable.name,
        description: editingTable.description || "",
        color: editingTable.color || "#3B82F6",
      });
    } else {
      form.reset({
        name: "",
        description: "",
        color: "#3B82F6",
      });
    }
  }, [editingTable, form]);

  const createTableMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/tables", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tabela criada com sucesso!",
        description: "A nova tabela foi adicionada ao sistema.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro ao criar tabela",
        description: "Ocorreu um erro ao criar a tabela. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateTableMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("PUT", `/api/tables/${editingTable?.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Tabela atualizada com sucesso!",
        description: "As alterações foram salvas.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      setEditingTable(null);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar tabela",
        description: "Ocorreu um erro ao salvar as alterações. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: async (tableId: string) => {
      await apiRequest("DELETE", `/api/tables/${tableId}`);
    },
    onSuccess: () => {
      toast({
        title: "Tabela excluída com sucesso!",
        description: "A tabela e todas as suas anotações foram removidas.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      if (selectedTableId && tables.find(t => t.id === selectedTableId)) {
        onTableSelect(null);
      }
    },
    onError: () => {
      toast({
        title: "Erro ao excluir tabela",
        description: "Ocorreu um erro ao excluir a tabela. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    if (editingTable) {
      updateTableMutation.mutate(data);
    } else {
      createTableMutation.mutate(data);
    }
  };

  const colors = [
    "#3B82F6", // Blue
    "#10B981", // Green
    "#F59E0B", // Yellow
    "#EF4444", // Red
    "#8B5CF6", // Purple
    "#06B6D4", // Cyan
    "#F97316", // Orange
    "#84CC16", // Lime
    "#EC4899", // Pink
    "#0EA5E9", // Sky
    "#374151", // Gray
    "#059669", // Emerald
    "#7C3AED", // Violet
    "#DC2626", // Red-600
    "#0D9488", // Teal
    "#BE123C", // Rose
  ];

  const tableTemplates = [
    // Pessoal
    { name: "Família", description: "Parentes e familiares", color: "#10B981", icon: "👨‍👩‍👧‍👦", category: "Pessoal" },
    { name: "Amigos", description: "Amigos pessoais", color: "#F59E0B", icon: "👥", category: "Pessoal" },
    { name: "Vizinhos", description: "Pessoas da vizinhança", color: "#06B6D4", icon: "🏠", category: "Pessoal" },
    { name: "Relacionamentos", description: "Histórico de relacionamentos", color: "#EC4899", icon: "💕", category: "Pessoal" },
    
    // Profissional
    { name: "Trabalho", description: "Colegas e contatos profissionais", color: "#3B82F6", icon: "💼", category: "Profissional" },
    { name: "Clientes", description: "Clientes e prospects", color: "#84CC16", icon: "🤝", category: "Profissional" },
    { name: "Fornecedores", description: "Prestadores de serviços", color: "#8B5CF6", icon: "🔧", category: "Profissional" },
    { name: "Networking", description: "Contatos de networking", color: "#0EA5E9", icon: "🌐", category: "Profissional" },
    
    // Serviços
    { name: "Médicos", description: "Profissionais de saúde", color: "#EF4444", icon: "🏥", category: "Serviços" },
    { name: "Escola", description: "Professores e funcionários", color: "#F97316", icon: "🎓", category: "Serviços" },
    { name: "Jurídico", description: "Advogados e consultores", color: "#374151", icon: "⚖️", category: "Serviços" },
    { name: "Financeiro", description: "Bancos e contadores", color: "#059669", icon: "💰", category: "Serviços" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Folder className="mr-2 w-5 h-5 text-primary" />
          Minhas Tabelas
        </h3>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nova Tabela
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Criar Nova Tabela</DialogTitle>
            </DialogHeader>
            
            {/* Quick Templates */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-700">Templates Rápidos</h4>
              
              {/* Templates por categoria */}
              {["Pessoal", "Profissional", "Serviços"].map((category) => (
                <div key={category} className="space-y-2">
                  <h5 className="text-xs font-medium text-gray-600 uppercase tracking-wide">{category}</h5>
                  <div className="grid grid-cols-2 gap-2">
                    {tableTemplates
                      .filter((template) => template.category === category)
                      .map((template) => (
                        <button
                          key={template.name}
                          type="button"
                          onClick={() => {
                            form.setValue("name", template.name);
                            form.setValue("description", template.description);
                            form.setValue("color", template.color);
                          }}
                          className="p-2 text-left border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">{template.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-900 truncate">{template.name}</p>
                              <p className="text-xs text-gray-500 truncate">{template.description}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              ))}
              
              <div className="border-t border-gray-200 pt-3">
                <p className="text-xs text-gray-500 mb-3">Ou crie uma tabela personalizada:</p>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da Tabela</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Contatos Trabalho, Família, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição (opcional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Descreva o propósito desta tabela..." 
                          rows={3} 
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
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cor da Tabela</FormLabel>
                      <FormControl>
                        <div className="grid grid-cols-8 gap-2">
                          {colors.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => field.onChange(color)}
                              className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                                field.value === color ? 'border-gray-800 scale-110' : 'border-gray-300'
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex space-x-3 pt-4">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit"
                    className="flex-1"
                    disabled={createTableMutation.isPending}
                  >
                    {createTableMutation.isPending ? "Criando..." : "Criar Tabela"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* All Tables Option */}
      <Card 
        className={`cursor-pointer transition-all ${
          selectedTableId === null ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-md'
        }`}
        onClick={() => onTableSelect(null)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gray-500 text-white rounded-lg p-2">
                <FolderPlus className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Todas as Anotações</h4>
                <p className="text-sm text-gray-600">Ver todas as anotações juntas</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Individual Tables */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-gray-200 rounded-lg w-10 h-10"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {tables.map((table) => (
            <Card 
              key={table.id}
              className={`cursor-pointer transition-all ${
                selectedTableId === table.id ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-md'
              }`}
              onClick={() => onTableSelect(table.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="text-white rounded-lg p-2"
                      style={{ backgroundColor: table.color }}
                    >
                      <Folder className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{table.name}</h4>
                      {table.description && (
                        <p className="text-sm text-gray-600">{table.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingTable(table);
                          }}
                          className="text-secondary hover:text-primary p-1 h-7 w-7"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Editar Tabela</DialogTitle>
                        </DialogHeader>
                        <Form {...form}>
                          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                              control={form.control}
                              name="name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nome da Tabela</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Ex: Contatos Trabalho, Família, etc." {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="description"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Descrição (opcional)</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      placeholder="Descreva o propósito desta tabela..." 
                                      rows={3} 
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
                              name="color"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Cor da Tabela</FormLabel>
                                  <FormControl>
                                    <div className="flex flex-wrap gap-2">
                                      {colors.map((color) => (
                                        <button
                                          key={color}
                                          type="button"
                                          onClick={() => field.onChange(color)}
                                          className={`w-8 h-8 rounded-full border-2 ${
                                            field.value === color ? 'border-gray-800' : 'border-gray-300'
                                          }`}
                                          style={{ backgroundColor: color }}
                                        />
                                      ))}
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <div className="flex space-x-3 pt-4">
                              <Button 
                                type="button"
                                variant="outline"
                                onClick={() => setEditingTable(null)}
                                className="flex-1"
                              >
                                Cancelar
                              </Button>
                              <Button 
                                type="submit"
                                className="flex-1"
                                disabled={updateTableMutation.isPending}
                              >
                                {updateTableMutation.isPending ? "Salvando..." : "Salvar"}
                              </Button>
                            </div>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => e.stopPropagation()}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 h-7 w-7"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir tabela?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita. Isso excluirá permanentemente a tabela "{table.name}" 
                            e todas as anotações associadas a ela.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteTableMutation.mutate(table.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}