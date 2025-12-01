export interface Usuario {
  id: number;
  nome: string;
  email: string;
  dataCriacao?: string;
  status?: number;
}

export interface AuthResponse {
  token: string;
}

export interface Categoria {
  id: number;
  nome: string;
  descricao?: string;
}

export interface Lembrete {
  id: number;
  titulo: string;
  descricao?: string;
  dataHora: string;
  status: 'PENDENTE' | 'CONCLUIDO';
  criadoEm?: string;
  atualizadoEm?: string;
  usuario?: Usuario;
  categoria?: Categoria;
}

export interface Notificacao {
  id: number;
  statusEnviadoEm?: string;
  statusEnvio: 'AGENDADA' | 'ENVIADA' | 'FALHOU';
  lembrete?: Lembrete;
}

export interface LoginRequest {
  email: string;
  senha?: string; // O backend espera 'password' no JSON, mas vamos mapear corretamente na chamada
  password?: string;
}
