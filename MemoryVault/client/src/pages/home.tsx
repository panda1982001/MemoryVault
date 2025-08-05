import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { type Note } from "@shared/schema";
import NoteForm from "@/components/note-form";
import NotesTimeline from "@/components/notes-timeline";
import PeopleView from "@/components/people-view";
import TableView from "@/components/table-view";
import TableManager from "@/components/table-manager";
import EditNoteModal from "@/components/edit-note-modal";
import DeleteNoteModal from "@/components/delete-note-modal";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NotebookTabs, Search, List, Settings, History, Users, TableIcon } from "lucide-react";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPeriod, setFilterPeriod] = useState("all");
  const [viewMode, setViewMode] = useState<"timeline" | "people" | "table">("timeline");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: selectedTableId ? ["/api/tables", selectedTableId, "notes"] : ["/api/notes"],
  });

  const filteredNotes = notes.filter(note => {
    const matchesSearch = searchQuery === "" || 
      note.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.context.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    const noteDate = new Date(note.date);
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    switch (filterPeriod) {
      case "today":
        return noteDate >= startOfToday;
      case "week":
        return noteDate >= startOfWeek;
      case "month":
        return noteDate >= startOfMonth;
      case "year":
        return noteDate >= startOfYear;
      default:
        return true;
    }
  });

  // Get unique people count
  const uniquePeople = new Set(notes.map(note => note.name.trim())).size;

  const stats = {
    totalNotes: notes.length,
    uniquePeople: uniquePeople,
    thisMonth: notes.filter(note => {
      const noteDate = new Date(note.date);
      const now = new Date();
      return noteDate.getMonth() === now.getMonth() && noteDate.getFullYear() === now.getFullYear();
    }).length,
    activeReminders: notes.filter(note => note.hasReminder).length,
  };

  const handleNoteCreated = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
    queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
  };

  const handleNoteUpdated = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
    queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
    setEditingNote(null);
  };

  const handleNoteDeleted = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
    queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
    setDeletingNoteId(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-white rounded-lg p-2">
                <NotebookTabs className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Meus Contatos</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-secondary hover:text-gray-900 transition-colors">
                <List className="w-5 h-5" />
              </button>
              <button className="text-secondary hover:text-gray-900 transition-colors">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar with form, table manager and stats */}
          <div className="lg:col-span-1 space-y-6">
            <TableManager 
              selectedTableId={selectedTableId}
              onTableSelect={setSelectedTableId}
            />
            
            <NoteForm 
              selectedTableId={selectedTableId}
              onNoteCreated={handleNoteCreated} 
            />

            {/* Statistics */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-secondary mb-4">Estatísticas</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total de anotações</span>
                    <span className="font-semibold text-gray-900">{stats.totalNotes}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Pessoas diferentes</span>
                    <span className="font-semibold text-blue-600">{stats.uniquePeople}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Este mês</span>
                    <span className="font-semibold text-primary">{stats.thisMonth}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Lembretes ativos</span>
                    <span className="font-semibold text-success">{stats.activeReminders}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main content area */}
          <div className="lg:col-span-2">
            {/* View Mode Toggle */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <Button
                      variant={viewMode === "timeline" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("timeline")}
                      className="flex items-center gap-2"
                    >
                      <History className="w-4 h-4" />
                      Timeline
                    </Button>
                    <Button
                      variant={viewMode === "people" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("people")}
                      className="flex items-center gap-2"
                    >
                      <Users className="w-4 h-4" />
                      Pessoas
                    </Button>
                    <Button
                      variant={viewMode === "table" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("table")}
                      className="flex items-center gap-2"
                    >
                      <TableIcon className="w-4 h-4" />
                      Tabela
                    </Button>
                  </div>
                  
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Buscar por nome, data ou palavra-chave..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os períodos</SelectItem>
                        <SelectItem value="today">Hoje</SelectItem>
                        <SelectItem value="week">Esta semana</SelectItem>
                        <SelectItem value="month">Este mês</SelectItem>
                        <SelectItem value="year">Este ano</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Content based on view mode */}
            {viewMode === "timeline" ? (
              <NotesTimeline
                notes={filteredNotes}
                isLoading={isLoading}
                onEditNote={setEditingNote}
                onDeleteNote={setDeletingNoteId}
              />
            ) : viewMode === "people" ? (
              <PeopleView
                notes={filteredNotes}
                isLoading={isLoading}
                onEditNote={setEditingNote}
                onDeleteNote={setDeletingNoteId}
              />
            ) : (
              <TableView
                notes={filteredNotes}
                isLoading={isLoading}
                onEditNote={setEditingNote}
                onDeleteNote={setDeletingNoteId}
              />
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {editingNote && (
        <EditNoteModal
          note={editingNote}
          onClose={() => setEditingNote(null)}
          onNoteUpdated={handleNoteUpdated}
        />
      )}

      {deletingNoteId && (
        <DeleteNoteModal
          noteId={deletingNoteId}
          onClose={() => setDeletingNoteId(null)}
          onNoteDeleted={handleNoteDeleted}
        />
      )}
    </div>
  );
}
