import { type Note } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateToBrazilian, formatTimeFromDate, isToday, isYesterday } from "@/lib/date-utils";
import { Users, Edit, Trash2, Clock, Bell, Calendar } from "lucide-react";

interface PeopleViewProps {
  notes: Note[];
  isLoading: boolean;
  onEditNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
}

export default function PeopleView({ notes, isLoading, onEditNote, onDeleteNote }: PeopleViewProps) {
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
            <Users className="text-primary mr-2 w-5 h-5" />
            Por Pessoas
          </h2>
          <div className="text-sm text-secondary">
            0 pessoas encontradas
          </div>
        </div>
        <Card>
          <CardContent className="p-12">
            <div className="text-gray-500">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma pessoa encontrada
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

  // Group notes by person name
  const groupedByPerson = notes.reduce((groups, note) => {
    const personName = note.name.trim();
    if (!groups[personName]) {
      groups[personName] = [];
    }
    groups[personName].push(note);
    return groups;
  }, {} as Record<string, Note[]>);

  // Sort people by most recent note
  const sortedPeopleNames = Object.keys(groupedByPerson).sort((a, b) => {
    const mostRecentA = Math.max(...groupedByPerson[a].map(note => new Date(note.date).getTime()));
    const mostRecentB = Math.max(...groupedByPerson[b].map(note => new Date(note.date).getTime()));
    return mostRecentB - mostRecentA;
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

  const totalPeople = sortedPeopleNames.length;

  return (
    <div className="space-y-6">
      {/* People Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <Users className="text-primary mr-2 w-5 h-5" />
          Por Pessoas
        </h2>
        <div className="text-sm text-secondary">
          {totalPeople} {totalPeople === 1 ? 'pessoa' : 'pessoas'} encontradas
        </div>
      </div>

      {/* People Content */}
      <div className="space-y-8">
        {sortedPeopleNames.map((personName) => {
          const personNotes = groupedByPerson[personName].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          );
          const notesCount = personNotes.length;
          const latestNote = personNotes[0];
          const hasActiveReminders = personNotes.some(note => note.hasReminder);

          return (
            <Card key={personName} className="overflow-hidden">
              <CardContent className="p-0">
                {/* Person Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center font-semibold">
                        {personName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{personName}</h3>
                        <div className="flex items-center space-x-4 text-sm text-secondary">
                          <span>{notesCount} {notesCount === 1 ? 'anotação' : 'anotações'}</span>
                          {hasActiveReminders && (
                            <span className="flex items-center text-success">
                              <Bell className="mr-1 w-3 h-3" />
                              Com lembretes
                            </span>
                          )}
                          <span className="flex items-center">
                            <Clock className="mr-1 w-3 h-3" />
                            Última: {formatDateToBrazilian(new Date(latestNote.date))}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Person Notes */}
                <div className="p-4 space-y-4">
                  {personNotes.map((note, index) => {
                    const isLatest = index === 0;
                    
                    return (
                      <div
                        key={note.id}
                        className={`p-4 rounded-lg border ${isLatest ? 'border-primary/20 bg-primary/5' : 'border-gray-200 bg-white'} hover:shadow-sm transition-shadow`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-3">
                                <Badge className={`text-xs ${getCategoryColor(note.context)}`}>
                                  {getCategoryName(note.context)}
                                </Badge>
                                {isLatest && (
                                  <Badge variant="outline" className="text-xs text-primary border-primary">
                                    Mais recente
                                  </Badge>
                                )}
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
                                <Calendar className="mr-1 w-3 h-3" />
                                {formatDateToBrazilian(new Date(note.date))}
                              </span>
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
                            </div>
                          </div>
                          
                          <div className="ml-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onEditNote(note)}
                              className="text-secondary hover:text-primary"
                              title="Editar anotação"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}