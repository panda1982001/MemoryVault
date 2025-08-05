import { type Note } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateToBrazilian, formatTimeFromDate } from "@/lib/date-utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableIcon, Edit, Trash2, Bell, Calendar, Clock } from "lucide-react";

interface TableViewProps {
  notes: Note[];
  isLoading: boolean;
  onEditNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
}

export default function TableView({ notes, isLoading, onEditNote, onDeleteNote }: TableViewProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex space-x-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <TableIcon className="text-primary mr-2 w-5 h-5" />
            Visualização em Tabela
          </h2>
          <div className="text-sm text-secondary">
            0 anotações encontradas
          </div>
        </div>
        <Card>
          <CardContent className="p-12">
            <div className="text-gray-500">
              <TableIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma anotação encontrada
              </h3>
              <p className="text-sm text-gray-600">
                Crie sua primeira anotação ou ajuste os filtros de busca.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getCategoryColor = (context: string) => {
    const lowerContext = context.toLowerCase();
    if (lowerContext.includes('aniversário') || lowerContext.includes('parabéns')) {
      return 'bg-primary/10 text-primary';
    }
    if (lowerContext.includes('trabalho') || lowerContext.includes('projeto') || lowerContext.includes('reunião')) {
      return 'bg-blue-100 text-blue-700';
    }
    if (lowerContext.includes('família') || lowerContext.includes('familiar')) {
      return 'bg-green-100 text-green-700';
    }
    if (lowerContext.includes('academia') || lowerContext.includes('exercício')) {
      return 'bg-purple-100 text-purple-700';
    }
    return 'bg-gray-100 text-gray-700';
  };

  const getCategoryName = (context: string) => {
    const lowerContext = context.toLowerCase();
    if (lowerContext.includes('aniversário') || lowerContext.includes('parabéns')) {
      return 'Aniversário';
    }
    if (lowerContext.includes('trabalho') || lowerContext.includes('projeto') || lowerContext.includes('reunião')) {
      return 'Trabalho';
    }
    if (lowerContext.includes('família') || lowerContext.includes('familiar')) {
      return 'Família';
    }
    if (lowerContext.includes('academia') || lowerContext.includes('exercício')) {
      return 'Academia';
    }
    return 'Geral';
  };

  const sortedNotes = [...notes].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Table Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <TableIcon className="text-primary mr-2 w-5 h-5" />
          Visualização em Tabela
        </h2>
        <div className="text-sm text-secondary">
          {notes.length} anotações encontradas
        </div>
      </div>

      {/* Table Content */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-[150px] font-semibold">Nome</TableHead>
                  <TableHead className="w-[120px] font-semibold">Data</TableHead>
                  <TableHead className="w-[80px] font-semibold">Hora</TableHead>
                  <TableHead className="w-[100px] font-semibold">Categoria</TableHead>
                  <TableHead className="font-semibold">Contexto</TableHead>
                  <TableHead className="w-[80px] font-semibold text-center">Lembrete</TableHead>
                  <TableHead className="w-[100px] font-semibold text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedNotes.map((note, index) => (
                  <TableRow 
                    key={note.id} 
                    className={`hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center space-x-2">
                        <div className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-semibold">
                          {note.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-gray-900">{note.name}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center space-x-1 text-sm text-gray-600">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDateToBrazilian(new Date(note.date))}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center space-x-1 text-sm text-gray-600">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeFromDate(new Date(note.date))}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <Badge className={`text-xs ${getCategoryColor(note.context)}`}>
                        {getCategoryName(note.context)}
                      </Badge>
                    </TableCell>
                    
                    <TableCell className="max-w-md">
                      <div className="truncate text-gray-600" title={note.context}>
                        {note.context}
                      </div>
                    </TableCell>
                    
                    <TableCell className="text-center">
                      {note.hasReminder ? (
                        <div className="flex items-center justify-center" title="Lembrete ativo">
                          <Bell className="w-4 h-4 text-success" />
                        </div>
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center justify-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditNote(note)}
                          className="text-secondary hover:text-primary p-1 h-7 w-7"
                          title="Editar anotação"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDeleteNote(note.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 h-7 w-7"
                          title="Excluir anotação"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Exportar dados para análise externa
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const csvData = [
                    ['Nome', 'Data', 'Hora', 'Categoria', 'Contexto', 'Lembrete'],
                    ...sortedNotes.map(note => [
                      note.name,
                      formatDateToBrazilian(new Date(note.date)),
                      formatTimeFromDate(new Date(note.date)),
                      getCategoryName(note.context),
                      note.context.replace(/,/g, ';'), // Replace commas to avoid CSV issues
                      note.hasReminder ? 'Sim' : 'Não'
                    ])
                  ];
                  
                  const csvContent = csvData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const link = document.createElement('a');
                  const url = URL.createObjectURL(blob);
                  link.setAttribute('href', url);
                  link.setAttribute('download', `anotacoes_${new Date().toISOString().split('T')[0]}.csv`);
                  link.style.visibility = 'hidden';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="flex items-center gap-2"
              >
                <TableIcon className="w-4 h-4" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}