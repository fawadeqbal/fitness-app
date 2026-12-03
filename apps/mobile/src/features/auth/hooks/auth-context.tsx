import { createContext, use, type ReactNode } from 'react';

import type { AuthRepository } from '../api/auth-repository';

const AuthRepositoryContext = createContext<AuthRepository | null>(null);

export function AuthRepositoryProvider({
  value,
  children,
}: {
  value: AuthRepository;
  children: ReactNode;
}) {
  return <AuthRepositoryContext value={value}>{children}</AuthRepositoryContext>;
}

export function useAuthRepository(): AuthRepository {
  const repository = use(AuthRepositoryContext);
  if (!repository)
    throw new Error('useAuthRepository must be used inside <AuthRepositoryProvider>');
  return repository;
}
