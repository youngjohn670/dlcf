import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [access, setAccess] = useState<{ userId: string; roles: string[] } | null>(null);

  useEffect(() => {
    const apply = (next: Session | null) => {
      setSession(next);
      setUser(next?.user ?? null);
      setReady(true);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => apply(next));
    supabase.auth.getSession().then(({ data }) => apply(data.session));
    return () => subscription.unsubscribe();
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return setAccess(null);
    supabase.from("user_roles").select("role").eq("user_id", userId)
      .then(({ data }) => setAccess({ userId, roles: (data ?? []).map((r) => r.role) }));
  }, [userId]);

  const roles = user && access?.userId === user.id ? access.roles : [];
  const isAdmin = roles.length > 0;
  const isSuperAdmin = roles.includes("super_admin");
  // Stay loading until the signed-in user's role is known
  const loading = !ready || (!!user && access?.userId !== user.id);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, isSuperAdmin, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
