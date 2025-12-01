import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Categoria, Lembrete } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocation, useRoute } from 'wouter';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { format } from 'date-fns';

export default function LembreteForm() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute('/lembretes/editar/:id');
  const isEditing = match && params?.id;

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('');
  const [categoriaId, setCategoriaId] = useState<string>('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCategorias();
    if (isEditing) {
      fetchLembrete(params.id);
    }
  }, [isEditing, params?.id]);

  const fetchCategorias = async () => {
    try {
      const response = await api.get('/categorias');
      setCategorias(response.data);
    } catch (error) {
      toast.error('Erro ao carregar categorias');
    }
  };

  const fetchLembrete = async (id: string) => {
    setIsLoading(true);
    try {
      const response = await api.get(`/lembretes/${id}`);
      const lembrete: Lembrete = response.data;
      
      setTitulo(lembrete.titulo);
      setDescricao(lembrete.descricao || '');
      
      const dateObj = new Date(lembrete.dataHora);
      setData(format(dateObj, 'yyyy-MM-dd'));
      setHora(format(dateObj, 'HH:mm'));
      
      if (lembrete.categoria) {
        setCategoriaId(lembrete.categoria.id.toString());
      }
    } catch (error) {
      toast.error('Erro ao carregar lembrete');
      setLocation('/lembretes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    
    setIsSaving(true);
    
    try {
      const dataHora = `${data}T${hora}:00`;
      const payload = {
        titulo,
        descricao,
        dataHora,
        status: 'PENDENTE',
        usuario: { id: user.id },
        categoria: { id: parseInt(categoriaId) }
      };

      if (isEditing) {
        await api.put(`/lembretes/${params.id}`, payload);
        toast.success('Lembrete atualizado com sucesso!');
      } else {
        await api.post('/lembretes', payload);
        toast.success('Lembrete criado com sucesso!');
      }
      
      setLocation('/lembretes');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar lembrete');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/lembretes')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-heading font-bold text-primary">
          {isEditing ? 'Editar Lembrete' : 'Novo Lembrete'}
        </h1>
      </div>

      <Card className="soft-card">
        <CardHeader>
          <CardTitle>Detalhes da Tarefa</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="titulo">Título</Label>
              <Input 
                id="titulo" 
                placeholder="Ex: Dar remédio de verme" 
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                required
                className="rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categoria">Categoria</Label>
                <Select value={categoriaId} onValueChange={setCategoriaId} required>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="data">Data</Label>
                  <Input 
                    id="data" 
                    type="date" 
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    required
                    className="rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hora">Hora</Label>
                  <Input 
                    id="hora" 
                    type="time" 
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                    required
                    className="rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição (Opcional)</Label>
              <Textarea 
                id="descricao" 
                placeholder="Detalhes adicionais sobre o lembrete..." 
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="rounded-lg min-h-[100px]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setLocation('/lembretes')}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving} className="min-w-[120px]">
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Salvar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
