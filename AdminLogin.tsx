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
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const { signIn, signOut, isAdmin, loading: checking, user } = useAuth();
  const navigate = useNavigate();
  const [resetting, setResetting] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const { toast } = useToast();

  const findEmail = async () => {
    const value = email.trim();
    if (!value || value.includes("@")) return value;
    // Usernames work with capital or small letters
    const { data } = await (supabase as any).rpc("email_for_username", { _username: value });
    return (data ?? "") as string;
  };

  const sendReset = async () => {
    if (!email.trim()) return toast({ title: "Enter your email first" });
    setLoading(true);
    const address = await findEmail();
    const { error } = address ? await supabase.auth.resetPasswordForEmail(address) : { error: null };
    setLoading(false);
    if (error) return toast({ title: "Could not send email", description: error.message, variant: "destructive" });
    setSent(true);
    toast({ title: "Check your email", description: "If that account exists, we’ve sent it a code." });
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResetting(true); // stops the redirect while the password is being changed
    const { error } = await supabase.auth.verifyOtp({ email: await findEmail(), token: code.trim(), type: "recovery" });
    setLoading(false);
    if (error) {
      setResetting(false);
      return toast({ title: "Wrong or expired code", variant: "destructive" });
    }
    setSent(false);
  };

  const saveNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirm) return toast({ title: "Passwords do not match", variant: "destructive" });
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);
    if (error) return toast({ title: "Password not changed", description: error.message, variant: "destructive" });
    toast({ title: "Password changed" });
    setResetting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (isSignUp) {
      const { data: taken } = await (supabase as any).rpc("email_for_username", { _username: name });
      if (taken) { setLoading(false); return toast({ title: "That username is taken", variant: "destructive" }); }
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { data: { username: name.trim(), full_name: name.trim() }, emailRedirectTo: `${window.location.origin}/admin/login` },
      });
      setLoading(false);
      if (error) return toast({ title: "Sign up failed", description: error.message, variant: "destructive" });
      setIsSignUp(false);
      setPassword("");
      return toast({ title: "Request sent", description: "Confirm your email if asked, then wait for the super admin to approve you." });
    }
    const login = await findEmail();
    const { error } = login ? await signIn(login, password) : { error: new Error("Invalid login credentials") };
    setLoading(false);

    if (error) {
      toast({ title: "Login Failed", description: error.message, variant: "destructive" });
    }
  };

  useEffect(() => {
    if (!resetting && user && isAdmin) navigate("/admin");
  }, [resetting, user, isAdmin, navigate]);

  const pending = !!user && !checking && !isAdmin;

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Church className="h-12 w-12 text-accent mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold text-primary-foreground">{resetting ? "Set New Password" : isSignUp ? "Admin Sign Up" : "Admin Login"}</h1>
          <p className="text-primary-foreground/60 mt-2">{resetting ? "Choose a new password" : isSignUp ? "Request access to manage DLCF FUW" : "Sign in to manage DLCF FUW"}</p>
        </div>

        {resetting ? (
          <form onSubmit={saveNewPassword} className="bg-card rounded-2xl p-8 shadow-deep space-y-4">
            {checking ? (
              <p className="text-foreground text-center">Checking your link...</p>
            ) : !user ? (
              <>
                <p className="text-foreground text-center">This link is invalid or has expired.</p>
                <Button type="button" variant="outline" className="w-full" onClick={() => setResetting(false)}>Back to sign in</Button>
              </>
            ) : (
              <>
                <Input type="password" placeholder="New password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                <Input type="password" placeholder="Confirm new password" minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                <Button type="submit" disabled={loading} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">{loading ? "Saving..." : "Save password"}</Button>
              </>
            )}
          </form>
        ) : sent ? (
          <form onSubmit={verifyCode} className="bg-card rounded-2xl p-8 shadow-deep space-y-4">
            <Input inputMode="numeric" autoComplete="one-time-code" placeholder="Paste the code from your email" value={code} onChange={(e) => setCode(e.target.value)} required />
            <Button type="submit" disabled={loading} className="w-full">Verify code</Button>
            <Button type="button" variant="outline" className="w-full" onClick={() => setSent(false)}>Back to sign in</Button>
          </form>
        ) : pending ? (
          <div className="bg-card rounded-2xl p-8 shadow-deep text-center space-y-4">
            <p className="text-foreground">Your account is waiting for the super admin’s approval.</p>
            <Button variant="outline" onClick={() => signOut()}>Sign out</Button>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 shadow-deep space-y-4">
          {isSignUp && (
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Username</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} pattern="[A-Za-z0-9_]{3,20}" title="3 to 20 letters, numbers or underscores" required />
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">{isSignUp ? "Email" : "Email or username"}</label>
            <Input
              type={isSignUp ? "email" : "text"}
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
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
          {!isSignUp && (
            <button type="button" onClick={sendReset} disabled={loading} className="w-full text-sm text-muted-foreground hover:text-accent">
              Forgot password?
            </button>
          )}
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-sm text-muted-foreground hover:text-accent">
            {isSignUp ? "Sign in as admin" : "Sign up as new admin"}
          </button>
        </form>
        )}
        <Link to="/" className="mt-6 block text-center text-sm text-primary-foreground/80 hover:text-accent">Return to homepage</Link>
      </div>
    </div>
  );
};

export default AdminLogin;
