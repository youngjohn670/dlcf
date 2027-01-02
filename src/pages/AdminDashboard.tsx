import { uploadFile } from "@/lib/upload";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { contentFields, fetchContent } from "@/lib/content";
import { youtubeId, youtubeThumbnail } from "@/lib/youtube";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ManageAdmins from "@/components/ManageAdmins";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Church, LogOut, Video, Headphones, BookOpen, GraduationCap,
  Calendar, Users, Radio, Bell, Plus, Trash2, Edit, X, Save
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Tab = "admins" | "pages" | "sermons" | "books" | "library" | "events" | "leaders" | "streams" | "notifications";

const tabs: { key: Tab; label: string; icon: typeof Video }[] = [
  { key: "pages", label: "Pages", icon: Church },
  { key: "sermons", label: "Sermons", icon: Video },
  { key: "books", label: "Books", icon: BookOpen },
  { key: "library", label: "Library", icon: GraduationCap },
  { key: "events", label: "Events", icon: Calendar },
  { key: "leaders", label: "Leaders", icon: Users },
  { key: "streams", label: "Live Streams", icon: Radio },
  { key: "notifications", label: "Notifications", icon: Bell },
];

const ROLE_TABS: Record<string, string[]> = { media_admin: ["sermons", "streams"], library_admin: ["books", "library"], events_admin: ["events"] };

const AdminDashboard = () => {
  const { user, isAdmin, isSuperAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>("pages");
  const [me, setMe] = useState({ name: "", roles: [] as string[], approver: false });

  useEffect(() => {
    if (!user) return;
    const db = supabase as any;
    Promise.all([
      db.from("admin_usernames").select("username").eq("user_id", user.id).maybeSingle(),
      db.from("user_roles").select("role").eq("user_id", user.id),
      db.from("approvers").select("user_id").eq("user_id", user.id),
    ]).then(([n, r, a]: any[]) => setMe({ name: n.data?.username ?? user.email, roles: (r.data ?? []).map((x: any) => x.role), approver: !!a.data?.length }));
  }, [user]);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate("/admin/login");
    }
  }, [user, isAdmin, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Church className="h-10 w-10 text-accent mx-auto mb-3 animate-pulse" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  const allTabs = [...tabs, { key: "admins" as Tab, label: "Admins", icon: Users }];
  const allowed = me.roles.flatMap((r) => ROLE_TABS[r] ?? []);
  if (me.approver) allowed.push("admins");
  const visibleTabs = isSuperAdmin ? allTabs : allTabs.filter((t) => allowed.includes(t.key));
  const current = visibleTabs.some((t) => t.key === activeTab) ? activeTab : visibleTabs[0]?.key;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-hero flex-shrink-0 hidden lg:flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <Church className="h-6 w-6 text-accent" />
            <span className="font-display text-lg font-bold text-primary-foreground">Admin Panel</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {visibleTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                current === tab.key
                  ? "bg-accent text-accent-foreground shadow-gold"
                  : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 hover:translate-x-1"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <Button variant="secondary" className="w-full" onClick={() => { signOut(); navigate("/"); }}>
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 flex overflow-x-auto">
        {visibleTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 min-w-[60px] flex flex-col items-center gap-1 py-2 text-xs ${
              current === tab.key ? "text-accent" : "text-muted-foreground"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 p-6 lg:p-8 pb-20 lg:pb-8 overflow-auto">
        <div className="flex items-center justify-between mb-8 rounded-2xl bg-gradient-hero p-6 shadow-lg">
          <div>
            <p className="text-accent font-medium">Welcome "{me.name}"</p>
            <h1 className="font-display text-2xl font-bold text-primary-foreground capitalize">{current}</h1>
          </div>
          <div className="lg:hidden">
            <Button variant="secondary" size="sm" onClick={() => { signOut(); navigate("/"); }}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div key={current} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        {current === "admins" && <ManageAdmins isSuper={isSuperAdmin} />}
        {current === "pages" && <PagesManager />}
        {current === "sermons" && <SermonsManager />}
        {current === "books" && <BooksManager />}
        {current === "library" && <LibraryManager />}
        {current === "events" && <EventsManager />}
        {current === "leaders" && <LeadersManager />}
        {current === "streams" && <StreamsManager />}
        {current === "notifications" && <NotificationsManager />}
        </div>
      </main>
    </div>
  );
};

// === Shared edit helpers ===
const toLocal = (iso?: string) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

// Updates the row being edited, or adds a new one. An empty file field keeps the current file.
const saveRow = (table: string, editing: any, values: Record<string, any>) => {
  const db = (supabase as any).from(table);
  if (!editing) return db.insert(values);
  const files = ["cover_image", "file_url", "image", "photo_url"];
  const { sent_by, ...rest } = Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== null || !files.includes(k)));
  return db.update(rest).eq("id", editing.id);
};

function ItemRow({ title, subtitle, image, onEdit, onDelete, children }: { title: string; subtitle: React.ReactNode; image?: string | null; onEdit: () => void; onDelete: () => void; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-card border border-border transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-lg animate-in fade-in">
      {image ? <img src={image} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <div className="h-14 w-14 rounded-lg bg-accent/10 text-accent flex items-center justify-center font-display text-xl">{title?.[0]?.toUpperCase()}</div>}
      <div className="flex-1 min-w-[8rem]">
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex gap-2 ml-auto">
        {children}
        <Button variant="outline" size="sm" onClick={onEdit}><Edit className="h-4 w-4 mr-1" /> Edit</Button>
        <Button variant="outline" size="sm" aria-label="Delete" onClick={() => window.confirm(`Delete "${title}"?`) && onDelete()} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

// === Generic CRUD helpers ===

function useCrud(table: "sermons" | "books" | "library_resources" | "events" | "leaders" | "live_streams" | "notifications") {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    const { data, error } = await supabase.from(table).select("*").order("created_at", { ascending: false });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setItems(data || []);
    setLoading(false);
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from(table).delete().eq("id", id as any);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else {
      setItems(items.filter((i) => i.id !== id));
      toast({ title: "Deleted successfully" });
    }
  };

  useEffect(() => { fetchData(); }, []);

  return { items, loading, remove, refetch: fetchData };
}

// === Pages Manager ===
function PagesManager() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["content"], queryFn: fetchContent });
  const [edits, setEdits] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const save = async (key: string) => {
    if (key in edits) {
      const { error } = await (supabase as any).from("site_content").upsert({ key, value: edits[key] });
      if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
      await queryClient.invalidateQueries({ queryKey: ["content"] });
      toast({ title: "Saved" });
    }
    setEdits(({ [key]: _, ...rest }) => rest);
  };

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {contentFields.map(([key, label, fallback]) => {
        const open = key in edits;
        const value = data?.[key] ?? fallback;
        return (
          <div key={key} className={`rounded-xl bg-card border p-4 space-y-3 transition-all hover:shadow-md ${open ? "border-accent shadow-md" : "border-border"}`}>
            <p className="text-sm font-semibold text-foreground">{label}</p>
            <Textarea rows={fallback.length > 60 ? 4 : 1} className="min-h-0" readOnly={!open} value={open ? edits[key] : value} onChange={(e) => setEdits({ ...edits, [key]: e.target.value })} />
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={open} onClick={() => setEdits({ ...edits, [key]: value })}><Edit className="h-4 w-4 mr-1" /> Edit</Button>
              <Button size="sm" disabled={!open} className="bg-accent text-accent-foreground" onClick={() => save(key)}><Save className="h-4 w-4 mr-1" /> Save</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// === Sermons Manager ===
function SermonsManager() {
  const { items, loading, remove, refetch } = useCrud("sermons");
  const [showForm, setShowForm] = useState(false);
  const blank = { title: "", speaker: "", description: "", sermon_type: "video", category: "message", video_source: "youtube", video_url: "", audio_url: "", tags: "" };
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<any>(null);
  const close = () => { setShowForm(false); setEditing(null); setForm(blank); };
  const edit = (item: any) => {
    setForm(Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, Array.isArray(item[k]) ? item[k].join(", ") : /_(date|time)$/.test(k) ? toLocal(item[k]) : item[k] ?? v])) as typeof blank);
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const videoId = youtubeId(form.video_url);
  const fail = (description: string) => {
    setSaving(false);
    toast({ title: "Error", description, variant: "destructive" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isVideo = form.sermon_type === "video";
    if (isVideo && !videoId) return fail("Paste a valid YouTube link");
    if (!isVideo && !audioFile && !editing?.audio_url) return fail("Choose an audio file");
    setSaving(true);
    let audio_url: string | null = isVideo ? null : editing?.audio_url ?? null;
    if (!isVideo && audioFile) {
      const path = `sermons/${crypto.randomUUID()}.${audioFile.name.split(".").pop()}`;
      const upload = await supabase.storage.from("media").upload(path, audioFile);
      if (upload.error) return fail(upload.error.message);
      audio_url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await saveRow("sermons", editing, {
      ...form,
      video_source: isVideo ? "youtube" : null,
      video_url: isVideo ? form.video_url.trim() : null,
      thumbnail: isVideo ? youtubeThumbnail(videoId!) : null,
      audio_url,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
    });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else {
      toast({ title: editing ? "Changes saved" : "Sermon added!" });
      close();
      setAudioFile(null);
      refetch();
    }
  };

  return (
    <div>
      <Button onClick={() => (showForm ? close() : setShowForm(true))} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Sermon
      </Button>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          {editing && <p className="font-semibold text-accent">Editing: {editing.title ?? editing.name}</p>}
          <div className="grid md:grid-cols-2 gap-4">
            <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <Input placeholder="Speaker" value={form.speaker} onChange={(e) => setForm({ ...form, speaker: e.target.value })} required />
          </div>
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid md:grid-cols-2 gap-4">
            <select className="border border-border rounded-md p-2 bg-background text-foreground" value={form.sermon_type} onChange={(e) => setForm({ ...form, sermon_type: e.target.value })}>
              <option value="video">Video</option>
              <option value="audio">Audio</option>
            </select>
            <select aria-label="Category" className="border border-border rounded-md p-2 bg-background text-foreground" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="message">Message</option>
              <option value="choir">Choir ministration</option>
            </select>
          </div>
          {form.sermon_type === "video" ? (
            <>
              <Input placeholder="YouTube link" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} required />
              {videoId && <img src={youtubeThumbnail(videoId)} alt="Video thumbnail" className="w-48 rounded-md" />}
            </>
          ) : (
            <Input type="file" accept="audio/*" onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)} required={!editing?.audio_url} />
          )}
          <Input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="outline" onClick={close}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}

      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((s) => (
            <ItemRow key={s.id} title={s.title} subtitle={<>{s.speaker} • {s.category === "choir" ? "Choir ministration" : "Message"} • {s.sermon_type} • {s.date_preached}</>} image={s.thumbnail} onEdit={() => edit(s)} onDelete={() => remove(s.id)} />
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No sermons yet. Add your first sermon above.</p>}
        </div>
      )}
    </div>
  );
}

// === Books Manager ===
function BooksManager() {
  const { items, loading, remove, refetch } = useCrud("books");
  const [showForm, setShowForm] = useState(false);
  const blank = { title: "", author: "", description: "", category: "Theology" };
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<any>(null);
  const close = () => { setShowForm(false); setEditing(null); setForm(blank); };
  const edit = (item: any) => {
    setForm(Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, Array.isArray(item[k]) ? item[k].join(", ") : /_(date|time)$/.test(k) ? toLocal(item[k]) : item[k] ?? v])) as typeof blank);
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    let files;
    try {
      files = {
        cover_image: await uploadFile("books", coverFile),
        file_url: await uploadFile("books", docFile),
      };
    } catch (err: any) {
      setSaving(false);
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
      return;
    }
    const { error } = await saveRow("books", editing, { ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: editing ? "Changes saved" : "Book added!" }); setCoverFile(null); setDocFile(null); close(); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => (showForm ? close() : setShowForm(true))} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Book
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          {editing && <p className="font-semibold text-accent">Editing: {editing.title ?? editing.name}</p>}
          <div className="grid md:grid-cols-2 gap-4">
            <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <Input placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
          </div>
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select className="border border-border rounded-md p-2 bg-background text-foreground w-full" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["Theology", "Christian Living", "Leadership", "Ministry", "Devotional"].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <label className="block text-sm text-muted-foreground space-y-1">
            <span>Cover picture</span>
            <Input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)} />
          </label>
          <label className="block text-sm text-muted-foreground space-y-1">
            <span>Book (PDF)</span>
            <Input type="file" accept=".pdf,application/pdf" onChange={(e) => setDocFile(e.target.files?.[0] ?? null)} />
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="outline" onClick={close}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((b) => (
            <ItemRow key={b.id} title={b.title} subtitle={<>{b.author} • {b.category}</>} image={b.cover_image} onEdit={() => edit(b)} onDelete={() => remove(b.id)} />
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No books yet.</p>}
        </div>
      )}
    </div>
  );
}

// === Library Manager ===
function LibraryManager() {
  const { items, loading, remove, refetch } = useCrud("library_resources");
  const [showForm, setShowForm] = useState(false);
  const blank = { title: "", description: "", category: "Bible Study" };
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<any>(null);
  const close = () => { setShowForm(false); setEditing(null); setForm(blank); };
  const edit = (item: any) => {
    setForm(Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, Array.isArray(item[k]) ? item[k].join(", ") : /_(date|time)$/.test(k) ? toLocal(item[k]) : item[k] ?? v])) as typeof blank);
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [docFile, setDocFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    let files;
    try {
      files = {
        file_url: await uploadFile("library_resources", docFile),
      };
    } catch (err: any) {
      setSaving(false);
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
      return;
    }
    const { error } = await saveRow("library_resources", editing, { ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: editing ? "Changes saved" : "Resource added!" }); setDocFile(null); close(); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => (showForm ? close() : setShowForm(true))} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Resource
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          {editing && <p className="font-semibold text-accent">Editing: {editing.title ?? editing.name}</p>}
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select className="border border-border rounded-md p-2 bg-background text-foreground w-full" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["Theology", "Christian Living", "Leadership", "Ministry Training", "Bible Study", "Academic"].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <label className="block text-sm text-muted-foreground space-y-1">
            <span>Document (PDF)</span>
            <Input type="file" accept=".pdf,application/pdf" onChange={(e) => setDocFile(e.target.files?.[0] ?? null)} />
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="outline" onClick={close}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((r) => (
            <ItemRow key={r.id} title={r.title} subtitle={<>{r.category}</>} onEdit={() => edit(r)} onDelete={() => remove(r.id)} />
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No library resources yet.</p>}
        </div>
      )}
    </div>
  );
}

// === Events Manager ===
function EventsManager() {
  const { items, loading, remove, refetch } = useCrud("events");
  const [showForm, setShowForm] = useState(false);
  const blank = { title: "", description: "", event_date: "", location: "" };
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<any>(null);
  const close = () => { setShowForm(false); setEditing(null); setForm(blank); };
  const edit = (item: any) => {
    setForm(Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, Array.isArray(item[k]) ? item[k].join(", ") : /_(date|time)$/.test(k) ? toLocal(item[k]) : item[k] ?? v])) as typeof blank);
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [pictureFile, setPictureFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    let files;
    try {
      files = {
        image: await uploadFile("events", pictureFile),
      };
    } catch (err: any) {
      setSaving(false);
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
      return;
    }
    const { error } = await saveRow("events", editing, { ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: editing ? "Changes saved" : "Event added!" }); setPictureFile(null); close(); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => (showForm ? close() : setShowForm(true))} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Event
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          {editing && <p className="font-semibold text-accent">Editing: {editing.title ?? editing.name}</p>}
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid md:grid-cols-2 gap-4">
            <Input type="datetime-local" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} required />
            <Input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <label className="block text-sm text-muted-foreground space-y-1">
            <span>Event picture</span>
            <Input type="file" accept="image/*" onChange={(e) => setPictureFile(e.target.files?.[0] ?? null)} />
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="outline" onClick={close}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((e) => (
            <ItemRow key={e.id} title={e.title} subtitle={<>{e.location} • {new Date(e.event_date).toLocaleDateString()}</>} image={e.image} onEdit={() => edit(e)} onDelete={() => remove(e.id)} />
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No events yet.</p>}
        </div>
      )}
    </div>
  );
}

// === Leaders Manager ===
function LeadersManager() {
  const { items, loading, remove, refetch } = useCrud("leaders");
  const [showForm, setShowForm] = useState(false);
  const blank = { name: "", position: "", bio: "", display_order: 0 };
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<any>(null);
  const close = () => { setShowForm(false); setEditing(null); setForm(blank); };
  const edit = (item: any) => {
    setForm(Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, Array.isArray(item[k]) ? item[k].join(", ") : /_(date|time)$/.test(k) ? toLocal(item[k]) : item[k] ?? v])) as typeof blank);
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    let files;
    try {
      files = {
        photo_url: await uploadFile("leaders", photoFile),
      };
    } catch (err: any) {
      setSaving(false);
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
      return;
    }
    const { error } = await saveRow("leaders", editing, { ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: editing ? "Changes saved" : "Leader added!" }); setPhotoFile(null); close(); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => (showForm ? close() : setShowForm(true))} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Leader
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          {editing && <p className="font-semibold text-accent">Editing: {editing.title ?? editing.name}</p>}
          <div className="grid md:grid-cols-2 gap-4">
            <Input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input placeholder="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required />
          </div>
          <Textarea placeholder="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <Input type="number" placeholder="Display Order" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value) || 0 })} />
          <label className="block text-sm text-muted-foreground space-y-1">
            <span>Leader photo</span>
            <Input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)} />
          </label>
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="outline" onClick={close}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((l) => (
            <ItemRow key={l.id} title={l.name} subtitle={<>{l.position}</>} image={l.photo_url} onEdit={() => edit(l)} onDelete={() => remove(l.id)} />
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No leaders yet.</p>}
        </div>
      )}
    </div>
  );
}

// === Streams Manager ===
function StreamsManager() {
  const { items, loading, remove, refetch } = useCrud("live_streams");
  const [showForm, setShowForm] = useState(false);
  const blank = { title: "", platform: "youtube", stream_url: "", scheduled_time: "", status: "scheduled" };
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<any>(null);
  const close = () => { setShowForm(false); setEditing(null); setForm(blank); };
  const edit = (item: any) => {
    setForm(Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, Array.isArray(item[k]) ? item[k].join(", ") : /_(date|time)$/.test(k) ? toLocal(item[k]) : item[k] ?? v])) as typeof blank);
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const { toast } = useToast();

  const endStream = async (id: string) => {
    const { error } = await supabase.from("live_streams").update({ status: "ended" }).eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Stream ended" }); refetch(); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await saveRow("live_streams", editing, { ...form, scheduled_time: form.scheduled_time || null });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: editing ? "Changes saved" : "Stream added!" }); close(); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => (showForm ? close() : setShowForm(true))} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Live Stream
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          {editing && <p className="font-semibold text-accent">Editing: {editing.title ?? editing.name}</p>}
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div className="grid md:grid-cols-2 gap-4">
            <select className="border border-border rounded-md p-2 bg-background text-foreground" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
              <option value="youtube">YouTube</option>
              <option value="facebook">Facebook</option>
              <option value="zoom">Zoom</option>
            </select>
            <select className="border border-border rounded-md p-2 bg-background text-foreground" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="scheduled">Scheduled</option>
              <option value="live">Live</option>
              <option value="ended">Ended</option>
            </select>
          </div>
          <Input placeholder="Stream URL" value={form.stream_url} onChange={(e) => setForm({ ...form, stream_url: e.target.value })} required />
          {form.platform === "youtube" && (
            <p className="text-sm text-muted-foreground">
              Add your channel URL and Sunday broadcast URL as separate YouTube entries. Broadcast links provide the embedded player, chat, and replay access.
            </p>
          )}
          <Input type="datetime-local" value={form.scheduled_time} onChange={(e) => setForm({ ...form, scheduled_time: e.target.value })} />
          <div className="flex gap-3">
            <Button type="submit" className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> Save</Button>
            <Button type="button" variant="outline" onClick={close}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((s) => (
            <ItemRow key={s.id} title={s.title} subtitle={<>{s.platform} • {s.status}</>} onEdit={() => edit(s)} onDelete={() => remove(s.id)}>
              {s.status !== "ended" && <Button size="sm" variant="destructive" onClick={() => endStream(s.id)}>End stream</Button>}
            </ItemRow>
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No live streams yet.</p>}
        </div>
      )}
    </div>
  );
}

// === Notifications Manager ===
function NotificationsManager() {
  const { items, loading, remove, refetch } = useCrud("notifications");
  const [showForm, setShowForm] = useState(false);
  const blank = { title: "", message: "", type: "general" };
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<any>(null);
  const close = () => { setShowForm(false); setEditing(null); setForm(blank); };
  const edit = (item: any) => {
    setForm(Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, Array.isArray(item[k]) ? item[k].join(", ") : /_(date|time)$/.test(k) ? toLocal(item[k]) : item[k] ?? v])) as typeof blank);
    setEditing(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const { toast } = useToast();
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await saveRow("notifications", editing, { ...form, sent_by: user?.id });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: editing ? "Changes saved" : "Notification sent!" }); close(); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => (showForm ? close() : setShowForm(true))} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Send Notification
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          {editing && <p className="font-semibold text-accent">Editing: {editing.title ?? editing.name}</p>}
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Textarea placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          <select className="border border-border rounded-md p-2 bg-background text-foreground w-full" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {["general", "sermon", "event", "book", "live", "prayer"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <div className="flex gap-3">
            <Button type="submit" className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> {editing ? "Save" : "Send"}</Button>
            <Button type="button" variant="outline" onClick={close}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((n) => (
            <ItemRow key={n.id} title={n.title} subtitle={<>{n.type} • {new Date(n.created_at).toLocaleDateString()}</>} onEdit={() => edit(n)} onDelete={() => remove(n.id)} />
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No notifications yet.</p>}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
