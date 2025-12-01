import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Notificacao } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Bell, Check, Clock, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

export default function Notificacoes() {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotificacoes();
  }, []);

  const fetchNotificacoes = async () => {
    setIsLoading(true);
    try {
      // Como não temos endpoint direto de notificações por usuário, vamos buscar todas
      // Em produção, isso deveria ser filtrado no backend
      const response = await api.get('/notificacoes');
      setNotificacoes(response.data);
    } catch (error) {
      toast.error('Erro ao carregar notificações');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ENVIADA': return <Check className="h-5 w-5 text-green-500" />;
      case 'AGENDADA': return <Clock className="h-5 w-5 text-blue-500" />;
      case 'FALHOU': return <AlertCircle className="h-5 w-5 text-red-500" />;
      default: return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ENVIADA': return 'Enviada';
      case 'AGENDADA': return 'Agendada';
      case 'FALHOU': return 'Falhou';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-primary">Notificações</h1>
        <p className="text-muted-foreground">Histórico de alertas enviados</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : notificacoes.length > 0 ? (
        <div className="space-y-4">
          {notificacoes.map((notificacao) => (
            <Card key={notificacao.id} className="soft-card">
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-full bg-muted/50`}>
                  {getStatusIcon(notificacao.statusEnvio)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-foreground">
                    {notificacao.lembrete?.titulo || 'Lembrete sem título'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Status: <span className="font-medium">{getStatusLabel(notificacao.statusEnvio)}</span>
                  </p>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  {notificacao.statusEnviadoEm ? (
                    format(new Date(notificacao.statusEnviadoEm), "dd/MM/yyyy HH:mm")
                  ) : (
                    <span>-</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="bg-muted/30 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
            <Bell className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Nenhuma notificação</h3>
          <p className="text-muted-foreground">Você ainda não recebeu notificações.</p>
        </div>
      )}
    </div>
  );
}
