export type GuestSession = { status: 'guest' };

export type AuthenticatedSession = {
  status: 'authenticated';
  provider: 'supabase';
  user: { id: string; email: string; displayName?: string };
};

export type AuthSession = GuestSession | AuthenticatedSession;

export type AuthCredentials = {
  email: string;
  password: string;
};

export type AuthFailure = {
  ok: false;
  code:
    | 'not_configured'
    | 'invalid_credentials'
    | 'invalid_display_name'
    | 'provider_error';
  /** Raw diagnostic text: never show it to people. */
  message: string;
  /** Error code and HTTP status reported by the provider, when it has them. */
  providerCode?: string;
  status?: number;
};

export type AuthResult =
  | {
      ok: true;
      session: AuthSession;
      requiresEmailConfirmation: boolean;
    }
  | AuthFailure;

export interface AuthSessionBoundary {
  getSession(): Promise<AuthSession>;
  signIn(credentials: AuthCredentials): Promise<AuthResult>;
  signUp(credentials: AuthCredentials): Promise<AuthResult>;
  signOut(): Promise<AuthResult>;
  updateDisplayName(name: string): Promise<AuthResult>;
}
