import { type Note } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateToBrazilian, formatTimeFromDate, isToday, isYesterday, formatDateHeader } from "@/lib/date-utils";
import { History, Edit, Trash2, Clock, Bell, Calendar } from "lucide-react";

interface NotesTimelineProps {
  notes: Note[];
  isLoading: boolean;
  onEditNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
}

export default function NotesTimeline({ notes, isLoading, onEditNote, onDeleteNote }: NotesTimelineProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <History className="text-primary mr-2 w-5 h-5" />
            Linha do Tempo
          </h2>
          <div className="text-sm text-secondary">
            0 anotações encontradas
          </div>
        </div>
        <Card>
          <CardContent className="p-12">
            <div className="text-gray-500">
              <History className="w-16 h-16 mx-auto mb-4 text-gray-300" />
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

  // Group notes by date
  const groupedNotes = notes.reduce((groups, note) => {
    const dateKey = formatDateToBrazilian(new Date(note.date));
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(note);
    return groups;
  }, {} as Record<string, Note[]>);

  const sortedDateKeys = Object.keys(groupedNotes).sort((a, b) => {
    const dateA = new Date(groupedNotes[a][0].date);
    const dateB = new Date(groupedNotes[b][0].date);
    return dateB.getTime() - dateA.getTime();
  });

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

  return (
    <div className="space-y-6">
      {/* History Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <History className="text-primary mr-2 w-5 h-5" />
          Linha do Tempo
        </h2>
        <div className="text-sm text-secondary">
          {notes.length} anotações encontradas
        </div>
      </div>

      {/* History Content */}
      <div className="space-y-6">
        {sortedDateKeys.map((dateKey, sectionIndex) => {
          const sectionNotes = groupedNotes[dateKey];
          const sampleDate = new Date(sectionNotes[0].date);
          
          return (
            <div key={dateKey} className="relative">
              {/* Date Header */}
              <div className="sticky top-4 bg-background/80 backdrop-blur-sm py-2 mb-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  {formatDateHeader(sampleDate)}
                </h3>
              </div>

              {/* Notes for this date */}
              <div className="space-y-4 ml-6">
                {sectionNotes.map((note, noteIndex) => {
                  const isLast = sectionIndex === sortedDateKeys.length - 1 && noteIndex === sectionNotes.length - 1;
                  const isActive = isToday(new Date(note.date));
                  
                  return (
                    <div
                      key={note.id}
                      className="relative bg-surface rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
                    >
                      {/* History dot */}
                      <div className={`absolute -left-6 top-6 w-3 h-3 rounded-full border-2 border-background ${
                        isActive ? 'bg-primary' : 'bg-gray-300'
                      }`} />
                      
                      {/* History line */}
                      {!isLast && (
                        <div className="absolute -left-5 top-7 w-1 h-16 bg-gray-200" />
                      )}

                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-3">
                              <h4 className="font-semibold text-gray-900">{note.name}</h4>
                              <Badge className={`text-xs ${getCategoryColor(note.context)}`}>
                                {getCategoryName(note.context)}
                              </Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDeleteNote(note.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 h-6 w-6"
                              title="Excluir esta anotação"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                          
                          <p className="text-gray-600 mb-3">{note.context}</p>
                          
                          <div className="flex items-center space-x-4 text-sm text-secondary">
                            <span className="flex items-center">
                              <Clock className="mr-1 w-3 h-3" />
                              {formatTimeFromDate(new Date(note.date))}
                            </span>
                            {note.hasReminder && (
                              <span className="flex items-center text-success">
                                <Bell className="mr-1 w-3 h-3" />
                                Lembrete ativo
                              </span>
                            )}
                            {!isToday(new Date(note.date)) && !isYesterday(new Date(note.date)) && (
                              <span className="flex items-center">
                                <Calendar className="mr-1 w-3 h-3" />
                                {formatDateToBrazilian(new Date(note.date))}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEditNote(note)}
                            className="text-secondary hover:text-primary"
                            title="Editar anotação"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => onDeleteNote(note.id)}
                            className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border border-red-200"
                            title="Excluir anotação"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
