import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Church, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "signin" | "signup" | "forgot" | "reset";
const titles: Record<Mode, string> = { signin: "Admin Login", signup: "Admin Sign Up", forgot: "Forgot Password", reset: "Set New Password" };
const buttons: Record<Mode, string> = { signin: "Sign In", signup: "Sign Up", forgot: "Email me a reset link", reset: "Save password" };

const findEmail = async (value: string) => {
  const login = value.trim();
  if (login.includes("@")) return login;
  // Usernames work with capital or small letters
  const { data } = await (supabase as any).rpc("email_for_username", { _username: login });
  return (data ?? "") as string;
};

const AdminLogin = () => {
  // The emailed reset link comes back here with ?reset=1
  const [mode, setMode] = useState<Mode>(() => (new URLSearchParams(window.location.search).get("reset") ? "reset" : "signin"));
  const [username, setUsername] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const { user, isAdmin, loading, signIn, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (mode !== "reset" && user && isAdmin) navigate("/admin");
  }, [mode, user, isAdmin, navigate]);

  const go = (next: Mode) => { setMode(next); setPassword(""); setMessage(null); };
  const fail = (text: string) => setMessage({ text, error: true });

  const run = async () => {
    if (mode === "signin") {
      const email = await findEmail(login);
      if (!email) return fail("Wrong username or password");
      const { error } = await signIn(email, password);
      if (error) fail(error.message);
    } else if (mode === "signup") {
      if (await findEmail(username)) return fail("That username is taken");
      const { data, error } = await supabase.auth.signUp({
        email: login.trim(),
        password,
        options: { data: { username: username.trim(), full_name: username.trim() }, emailRedirectTo: `${window.location.origin}/admin/login` },
      });
      if (error) return fail(error.message);
      go("signin");
      setMessage({ text: data.session ? "Request sent. Wait for the super admin to approve you." : "Check your email to confirm your account, then wait for approval." });
    } else if (mode === "forgot") {
      const email = await findEmail(login);
      if (email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin/login?reset=1` });
        if (error) return fail(error.message);
      }
      setMessage({ text: "If that account exists, a reset link is on its way. Check your spam folder too." });
    } else {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return fail(error.message);
      window.history.replaceState(null, "", "/admin/login");
      go("signin");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await run();
    } catch {
      fail("Could not connect. Check your internet and try again.");
    }
    setBusy(false);
  };

  const link = "w-full text-sm text-muted-foreground hover:text-accent";
  const pending = mode !== "reset" && !!user && !loading && !isAdmin;
  const expired = mode === "reset" && !loading && !user;

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Church className="h-12 w-12 text-accent mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold text-primary-foreground">{titles[mode]}</h1>
        </div>

        <div className="bg-card rounded-2xl p-8 shadow-deep space-y-4">
          {message && <p role="alert" className={`text-sm text-center ${message.error ? "text-destructive" : "text-foreground"}`}>{message.text}</p>}

          {pending ? (
            <>
              <p className="text-foreground text-center">Your account is waiting for approval.</p>
              <Button variant="outline" className="w-full" onClick={() => signOut()}>Sign out</Button>
            </>
          ) : expired ? (
            <>
              <p className="text-foreground text-center">This reset link is invalid or has expired.</p>
              <Button variant="outline" className="w-full" onClick={() => go("forgot")}>Send a new link</Button>
            </>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {mode === "signup" && (
                <Input placeholder="Username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} pattern="[A-Za-z0-9_]{3,20}" title="3 to 20 letters, numbers or underscores" required />
              )}
              {mode !== "reset" && (
                <Input type={mode === "signup" ? "email" : "text"} placeholder={mode === "signup" ? "Email" : "Username or email"} autoCapitalize="none" value={login} onChange={(e) => setLogin(e.target.value)} required />
              )}
              {mode !== "forgot" && (
                <div className="relative">
                  <Input type={show ? "text" : "password"} className="pr-10" placeholder={mode === "reset" ? "New password" : "Password"} minLength={mode === "signin" ? undefined : 8} value={password} onChange={(e) => setPassword(e.target.value)} required />
                  <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              )}
              <Button type="submit" disabled={busy} className="w-full bg-gradient-gold text-accent-foreground hover:opacity-90 shadow-gold">{busy ? "Please wait..." : buttons[mode]}</Button>
              {mode === "signin" && <button type="button" className={link} onClick={() => go("forgot")}>Forgot password?</button>}
              {mode === "signin" && <button type="button" className={link} onClick={() => go("signup")}>New admin? Sign up</button>}
              {(mode === "signup" || mode === "forgot") && <button type="button" className={link} onClick={() => go("signin")}>Back to sign in</button>}
            </form>
          )}
        </div>
        <Link to="/" className="mt-6 block text-center text-sm text-primary-foreground/80 hover:text-accent">Return to homepage</Link>
      </div>
    </div>
  );
};

export default AdminLogin;
