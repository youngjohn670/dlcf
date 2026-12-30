import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Church, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const { signIn, signOut, isAdmin, loading: checking, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/admin/login` },
      });
      setLoading(false);
      if (error) return toast({ title: "Sign up failed", description: error.message, variant: "destructive" });
      setIsSignUp(false);
      setPassword("");
      return toast({ title: "Request sent", description: "Confirm your email if asked, then wait for the super admin to approve you." });
    }
    let login = email.trim();
    if (!login.includes("@")) {
      // Usernames work with capital or small letters
      const { data } = await (supabase as any).rpc("email_for_username", { _username: login });
      login = data ?? "";
    }
    const { error } = login ? await signIn(login, password) : { error: new Error("Invalid login credentials") };
    setLoading(false);

    if (error) {
      toast({ title: "Login Failed", description: error.message, variant: "destructive" });
    }
  };

  useEffect(() => {
    if (user && isAdmin) navigate("/admin");
  }, [user, isAdmin, navigate]);

  const pending = !!user && !checking && !isAdmin;

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Church className="h-12 w-12 text-accent mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold text-primary-foreground">{isSignUp ? "Admin Sign Up" : "Admin Login"}</h1>
          <p className="text-primary-foreground/60 mt-2">{isSignUp ? "Request access to manage DLCF FUW" : "Sign in to manage DLCF FUW"}</p>
        </div>

        {pending ? (
          <div className="bg-card rounded-2xl p-8 shadow-deep text-center space-y-4">
            <p className="text-foreground">Your account is waiting for the super admin’s approval.</p>
            <Button variant="outline" onClick={() => signOut()}>Sign out</Button>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 shadow-deep space-y-4">
          {isSignUp && (
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Full name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">{isSignUp ? "Email" : "Username or email"}</label>
            <Input
              type={isSignUp ? "email" : "text"}
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="fuwdlcf@gmail.com"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Password</label>
            <Input
              type="password"
              minLength={isSignUp ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-gold text-accent-foreground hover:opacity-90 shadow-gold"
          >
            <LogIn className="h-4 w-4 mr-2" />
            {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Sign In"}
          </Button>
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-sm text-muted-foreground hover:text-accent">
            {isSignUp ? "Already an admin? Sign in" : "New admin? Sign up"}
          </button>
        </form>
        )}
        <Link to="/" className="mt-6 block text-center text-sm text-primary-foreground/80 hover:text-accent">← Back to homepage</Link>
      </div>
    </div>
  );
};

export default AdminLogin;
