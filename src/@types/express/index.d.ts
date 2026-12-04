// Dados do treinador autenticado, preenchidos pelo middleware ensureAuthenticated.
declare namespace Express {
  export interface Request {
    user?: {
      id: string;
      role: 'TRAINER' | 'GYM_LEADER' | 'ADMIN';
    };
    accessToken?: {
      value: string;
      /** Claim `exp` (segundos desde 1970) */
      exp: number;
    };
  }
}
