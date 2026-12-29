import { uploadFile } from "@/lib/upload";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { contentFields, fetchContent } from "@/lib/content";
import { youtubeId, youtubeThumbnail } from "@/lib/youtube";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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

const AdminDashboard = () => {
  const { user, isAdmin, isSuperAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>("pages");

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

  const visibleTabs = isSuperAdmin ? [...tabs, { key: "admins" as Tab, label: "Admins", icon: Users }] : tabs;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border flex-shrink-0 hidden lg:flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <Church className="h-6 w-6 text-accent" />
            <span className="font-display text-lg font-bold text-foreground">Admin Panel</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {visibleTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-accent/10 text-accent"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <Button variant="outline" className="w-full" onClick={() => { signOut(); navigate("/"); }}>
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
              activeTab === tab.key ? "text-accent" : "text-muted-foreground"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 p-6 lg:p-8 pb-20 lg:pb-8 overflow-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-bold text-foreground capitalize">{activeTab}</h1>
          <div className="lg:hidden">
            <Button variant="outline" size="sm" onClick={() => { signOut(); navigate("/"); }}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {activeTab === "admins" && isSuperAdmin && <AdminsManager />}
        {activeTab === "pages" && <PagesManager />}
        {activeTab === "sermons" && <SermonsManager />}
        {activeTab === "books" && <BooksManager />}
        {activeTab === "library" && <LibraryManager />}
        {activeTab === "events" && <EventsManager />}
        {activeTab === "leaders" && <LeadersManager />}
        {activeTab === "streams" && <StreamsManager />}
        {activeTab === "notifications" && <NotificationsManager />}
      </main>
    </div>
  );
};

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

// === Admin approvals (super admin only) ===
function AdminsManager() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const { toast } = useToast();
  const load = async () => {
    const { data, error } = await (supabase as any).rpc("list_admin_accounts");
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setAccounts(data ?? []);
  };
  useEffect(() => { load(); }, []);

  const change = async (request: PromiseLike<{ error: any }>) => {
    const { error } = await request;
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    load();
  };

  return (
    <div className="space-y-3 max-w-2xl">
      {accounts.map((a) => (
        <div key={`${a.user_id}-${a.role}`} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">{a.full_name || a.email}</p>
            <p className="text-sm text-muted-foreground truncate">{a.email} • {a.role === "super_admin" ? "Super admin" : a.role ? "Admin" : "Waiting for approval"}</p>
          </div>
          {!a.role && <Button size="sm" onClick={() => change(supabase.from("user_roles").insert({ user_id: a.user_id, role: "media_admin" }))}>Approve</Button>}
          {a.role && a.role !== "super_admin" && <Button size="sm" variant="outline" onClick={() => change(supabase.from("user_roles").delete().eq("user_id", a.user_id))}>Remove access</Button>}
        </div>
      ))}
    </div>
  );
}

// === Pages Manager ===
function PagesManager() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["content"], queryFn: fetchContent });
  const [edits, setEdits] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const rows = Object.entries(edits).map(([key, value]) => ({ key, value }));
    if (!rows.length) return;
    const { error } = await (supabase as any).from("site_content").upsert(rows);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    await queryClient.invalidateQueries({ queryKey: ["content"] });
    setEdits({});
    toast({ title: "Changes saved" });
  };

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <form onSubmit={save} className="bg-card border border-border rounded-xl p-6 space-y-4 max-w-2xl">
      {contentFields.map(([key, label, fallback]) => (
        <label key={key} className="block text-sm font-medium text-foreground space-y-1">
          <span>{label}</span>
          <Textarea rows={fallback.length > 60 ? 4 : 1} className="min-h-0" value={edits[key] ?? data?.[key] ?? fallback} onChange={(e) => setEdits({ ...edits, [key]: e.target.value })} />
        </label>
      ))}
      <Button type="submit" className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> Save changes</Button>
    </form>
  );
}

// === Sermons Manager ===
function SermonsManager() {
  const { items, loading, remove, refetch } = useCrud("sermons");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", speaker: "", description: "", sermon_type: "video", video_source: "youtube", video_url: "", audio_url: "", tags: "" });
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
    if (!isVideo && !audioFile) return fail("Choose an audio file");
    setSaving(true);
    let audio_url: string | null = null;
    if (!isVideo && audioFile) {
      const path = `sermons/${crypto.randomUUID()}.${audioFile.name.split(".").pop()}`;
      const upload = await supabase.storage.from("media").upload(path, audioFile);
      if (upload.error) return fail(upload.error.message);
      audio_url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await supabase.from("sermons").insert({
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
      toast({ title: "Sermon added!" });
      setShowForm(false);
      setAudioFile(null);
      setForm({ title: "", speaker: "", description: "", sermon_type: "video", video_source: "youtube", video_url: "", audio_url: "", tags: "" });
      refetch();
    }
  };

  return (
    <div>
      <Button onClick={() => setShowForm(!showForm)} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Sermon
      </Button>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4">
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
          </div>
          {form.sermon_type === "video" ? (
            <>
              <Input placeholder="YouTube link" value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} required />
              {videoId && <img src={youtubeThumbnail(videoId)} alt="Video thumbnail" className="w-48 rounded-md" />}
            </>
          ) : (
            <Input type="file" accept="audio/*" onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)} required />
          )}
          <Input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}

      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div>
                <h3 className="font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.speaker} • {s.sermon_type} • {s.date_preached}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => remove(s.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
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
  const [form, setForm] = useState({ title: "", author: "", description: "", category: "Theology" });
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
    const { error } = await supabase.from("books").insert({ ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Book added!" }); setCoverFile(null); setDocFile(null); setShowForm(false); setForm({ title: "", author: "", description: "", category: "Theology" }); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => setShowForm(!showForm)} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Book
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4">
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
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((b) => (
            <div key={b.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div>
                <h3 className="font-semibold text-foreground">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.author} • {b.category}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => remove(b.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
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
  const [form, setForm] = useState({ title: "", description: "", category: "Bible Study" });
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
    const { error } = await supabase.from("library_resources").insert({ ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Resource added!" }); setDocFile(null); setShowForm(false); setForm({ title: "", description: "", category: "Bible Study" }); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => setShowForm(!showForm)} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Resource
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4">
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
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div>
                <h3 className="font-semibold text-foreground">{r.title}</h3>
                <p className="text-sm text-muted-foreground">{r.category}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => remove(r.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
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
  const [form, setForm] = useState({ title: "", description: "", event_date: "", location: "" });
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
    const { error } = await supabase.from("events").insert({ ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Event added!" }); setPictureFile(null); setShowForm(false); setForm({ title: "", description: "", event_date: "", location: "" }); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => setShowForm(!showForm)} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Event
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4">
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
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((e) => (
            <div key={e.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div>
                <h3 className="font-semibold text-foreground">{e.title}</h3>
                <p className="text-sm text-muted-foreground">{e.location} • {new Date(e.event_date).toLocaleDateString()}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => remove(e.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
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
  const [form, setForm] = useState({ name: "", position: "", bio: "", display_order: 0 });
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
    const { error } = await supabase.from("leaders").insert({ ...form, ...files });
    setSaving(false);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Leader added!" }); setPhotoFile(null); setShowForm(false); setForm({ name: "", position: "", bio: "", display_order: 0 }); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => setShowForm(!showForm)} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Leader
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4">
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
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((l) => (
            <div key={l.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div>
                <h3 className="font-semibold text-foreground">{l.name}</h3>
                <p className="text-sm text-muted-foreground">{l.position}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => remove(l.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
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
  const [form, setForm] = useState({ title: "", platform: "youtube", stream_url: "", scheduled_time: "", status: "scheduled" });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("live_streams").insert(form);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Stream added!" }); setShowForm(false); setForm({ title: "", platform: "youtube", stream_url: "", scheduled_time: "", status: "scheduled" }); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => setShowForm(!showForm)} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Add Live Stream
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4">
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
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div>
                <h3 className="font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.platform} • {s.status}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => remove(s.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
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
  const [form, setForm] = useState({ title: "", message: "", type: "general" });
  const { toast } = useToast();
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("notifications").insert({ ...form, sent_by: user?.id });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else { toast({ title: "Notification sent!" }); setShowForm(false); setForm({ title: "", message: "", type: "general" }); refetch(); }
  };

  return (
    <div>
      <Button onClick={() => setShowForm(!showForm)} className="mb-6 bg-accent text-accent-foreground hover:bg-accent/90">
        <Plus className="h-4 w-4 mr-2" /> Send Notification
      </Button>
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 mb-6 space-y-4">
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Textarea placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          <select className="border border-border rounded-md p-2 bg-background text-foreground w-full" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {["general", "sermon", "event", "book", "live", "prayer"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <div className="flex gap-3">
            <Button type="submit" className="bg-accent text-accent-foreground"><Save className="h-4 w-4 mr-2" /> Send</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}><X className="h-4 w-4 mr-2" /> Cancel</Button>
          </div>
        </form>
      )}
      {loading ? <p className="text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div>
                <h3 className="font-semibold text-foreground">{n.title}</h3>
                <p className="text-sm text-muted-foreground">{n.type} • {new Date(n.created_at).toLocaleDateString()}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => remove(n.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          {items.length === 0 && <p className="text-muted-foreground text-center py-8">No notifications yet.</p>}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
