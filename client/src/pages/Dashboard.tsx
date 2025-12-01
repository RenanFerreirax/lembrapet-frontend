import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Lembrete, Notificacao } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Calendar, CheckCircle2, Clock, Plus } from 'lucide-react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
  const { user } = useAuth();
  const [lembretes, setLembretes] = useState<Lembrete[]>([]);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) return;
      
      try {
        // Buscar lembretes do usuário
        const lembretesRes = await api.get(`/lembretes/usuario/${user.id}`);
        setLembretes(lembretesRes.data);
        
        // Buscar notificações (simulado, pois não temos endpoint direto de notificações por usuário na análise inicial)
        // Vamos pegar as notificações de todos os lembretes
        const allNotificacoes: Notificacao[] = [];
        for (const lembrete of lembretesRes.data) {
          try {
            const notifRes = await api.get(`/notificacoes/lembrete/${lembrete.id}`);
            allNotificacoes.push(...notifRes.data);
          } catch (e) {
            // Ignorar erros individuais
          }
        }
        setNotificacoes(allNotificacoes);
      } catch (error) {
        console.error('Erro ao carregar dados', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const lembretesPendentes = lembretes.filter(l => l.status === 'PENDENTE');
  const proximosLembretes = lembretesPendentes
    .sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary to-primary/80 text-white p-8 shadow-xl">
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
            Olá, {user?.nome?.split(' ')[0]}! 👋
          </h1>
          <p className="text-primary-foreground/90 text-lg max-w-xl">
            Vamos cuidar dos seus pets hoje? Você tem {lembretesPendentes.length} lembretes pendentes.
          </p>
          <div className="mt-6">
            <Link href="/lembretes/novo">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-bold rounded-full shadow-lg border-0">
                <Plus className="mr-2 h-5 w-5" />
                Novo Lembrete
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 opacity-20 transform translate-y-1/4 translate-x-1/4">
          <img src="/images/hero-banner.png" alt="Pets" className="w-96 h-auto object-contain" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="soft-card border-l-4 border-l-blue-400">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
              <Calendar className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total de Lembretes</p>
              <h3 className="text-2xl font-bold text-foreground">{lembretes.length}</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="soft-card border-l-4 border-l-green-400">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-full">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Concluídos</p>
              <h3 className="text-2xl font-bold text-foreground">
                {lembretes.filter(l => l.status === 'CONCLUIDO').length}
              </h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="soft-card border-l-4 border-l-orange-400">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-full">
              <Bell className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Notificações</p>
              <h3 className="text-2xl font-bold text-foreground">{notificacoes.length}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Próximos Lembretes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-heading font-bold text-foreground">Próximos Lembretes</h2>
          <Link href="/lembretes">
            <Button variant="ghost" className="text-primary hover:text-primary/80">Ver todos</Button>
          </Link>
        </div>
        
        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : proximosLembretes.length > 0 ? (
          <div className="grid gap-4">
            {proximosLembretes.map((lembrete) => (
              <Card key={lembrete.id} className="soft-card hover:scale-[1.01] transition-transform cursor-pointer group">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`p-3 rounded-full ${
                    lembrete.categoria?.nome.toLowerCase().includes('vacina') ? 'bg-blue-100 text-blue-600' :
                    lembrete.categoria?.nome.toLowerCase().includes('banho') ? 'bg-cyan-100 text-cyan-600' :
                    lembrete.categoria?.nome.toLowerCase().includes('medicamento') ? 'bg-red-100 text-red-600' :
                    'bg-primary/10 text-primary'
                  }`}>
                    <Clock className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                      {lembrete.titulo}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {lembrete.descricao || 'Sem descrição'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      {format(new Date(lembrete.dataHora), "HH:mm")}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {format(new Date(lembrete.dataHora), "EEEE, d MMM", { locale: ptBR })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="soft-card bg-muted/30 border-dashed">
            <CardContent className="p-8 flex flex-col items-center text-center">
              <img src="/images/empty-state.png" alt="Sem tarefas" className="w-48 h-auto mb-4 opacity-80" />
              <h3 className="text-lg font-bold text-foreground mb-1">Tudo tranquilo por aqui!</h3>
              <p className="text-muted-foreground mb-4">Você não tem lembretes pendentes para os próximos dias.</p>
              <Link href="/lembretes/novo">
                <Button variant="outline" className="rounded-full">Criar Lembrete</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
