import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Lembrete } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle2, Clock, Plus, Search, Trash2, Edit, Filter } from 'lucide-react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function Lembretes() {
  const { user } = useAuth();
  const [lembretes, setLembretes] = useState<Lembrete[]>([]);
  const [filteredLembretes, setFilteredLembretes] = useState<Lembrete[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    fetchLembretes();
  }, [user]);

  useEffect(() => {
    let result = lembretes;
    
    if (searchTerm) {
      result = result.filter(l => 
        l.titulo.toLowerCase().includes(searchTerm.toLowerCase()) || 
        l.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'todos') {
      result = result.filter(l => l.status === statusFilter);
    }
    
    setFilteredLembretes(result);
  }, [lembretes, searchTerm, statusFilter]);

  const fetchLembretes = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const response = await api.get(`/lembretes/usuario/${user.id}`);
      setLembretes(response.data);
    } catch (error) {
      toast.error('Erro ao carregar lembretes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/lembretes/${deleteId}`);
      setLembretes(lembretes.filter(l => l.id !== deleteId));
      toast.success('Lembrete removido com sucesso');
      setDeleteId(null);
    } catch (error) {
      toast.error('Erro ao remover lembrete');
    }
  };

  const toggleStatus = async (lembrete: Lembrete) => {
    try {
      const novoStatus = lembrete.status === 'PENDENTE' ? 'CONCLUIDO' : 'PENDENTE';
      await api.put(`/lembretes/${lembrete.id}`, {
        ...lembrete,
        status: novoStatus
      });
      
      setLembretes(lembretes.map(l => 
        l.id === lembrete.id ? { ...l, status: novoStatus } : l
      ));
      
      if (novoStatus === 'CONCLUIDO') {
        toast.success('Lembrete concluído! 🎉');
      }
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-primary">Meus Lembretes</h1>
          <p className="text-muted-foreground">Gerencie todas as tarefas de cuidado com seu pet</p>
        </div>
        <Link href="/lembretes/novo">
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <Plus className="mr-2 h-4 w-4" />
            Novo Lembrete
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="soft-card">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Buscar lembretes..." 
              className="pl-10 rounded-full bg-muted/50 border-transparent focus:bg-white transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="rounded-full bg-muted/50 border-transparent focus:bg-white">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Filtrar por status" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="PENDENTE">Pendentes</SelectItem>
                <SelectItem value="CONCLUIDO">Concluídos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredLembretes.length > 0 ? (
        <div className="grid gap-4">
          {filteredLembretes.map((lembrete) => (
            <Card key={lembrete.id} className={`soft-card transition-all duration-300 ${lembrete.status === 'CONCLUIDO' ? 'opacity-70 bg-muted/30' : 'hover:shadow-md'}`}>
              <CardContent className="p-4 flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="icon"
                  className={`rounded-full h-12 w-12 flex-shrink-0 ${
                    lembrete.status === 'CONCLUIDO' 
                      ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                      : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
                  }`}
                  onClick={() => toggleStatus(lembrete)}
                >
                  {lembrete.status === 'CONCLUIDO' ? <CheckCircle2 className="h-6 w-6" /> : <div className="h-5 w-5 rounded-full border-2 border-current" />}
                </Button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-bold text-lg truncate ${lembrete.status === 'CONCLUIDO' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {lembrete.titulo}
                    </h3>
                    {lembrete.categoria && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {lembrete.categoria.nome}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                    {lembrete.descricao || 'Sem descrição'}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(new Date(lembrete.dataHora), "dd/MM/yyyy 'às' HH:mm")}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/lembretes/editar/${lembrete.id}`}>
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-blue-50 hover:text-blue-600">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  
                  <Dialog open={deleteId === lembrete.id} onOpenChange={(open) => !open && setDeleteId(null)}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-full hover:bg-red-50 hover:text-red-600"
                        onClick={() => setDeleteId(lembrete.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Excluir Lembrete</DialogTitle>
                        <DialogDescription>
                          Tem certeza que deseja excluir "{lembrete.titulo}"? Esta ação não pode ser desfeita.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteId(null)}>Cancelar</Button>
                        <Button variant="destructive" onClick={handleDelete}>Excluir</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="bg-muted/30 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
            <Search className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Nenhum lembrete encontrado</h3>
          <p className="text-muted-foreground mb-6">Tente mudar os filtros ou crie um novo lembrete.</p>
          <Link href="/lembretes/novo">
            <Button variant="outline">Criar Lembrete</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
