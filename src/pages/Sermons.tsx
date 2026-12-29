import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Play, Headphones, Video, Search } from "lucide-react";

type MediaType = "all" | "video" | "audio";



const Sermons = () => {
  const [sermons, setSermons] = useState<any[]>([]);
  const [filter, setFilter] = useState<MediaType>("all");
  const [search, setSearch] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("sermons").select("*").order("date_preached", { ascending: false }).then(({ data }) => {
      setSermons(data || []);
    });
  }, []);

  const filtered = sermons.filter((s) => {
    const matchType = filter === "all" || s.sermon_type === filter;
    const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.speaker.toLowerCase().includes(search.toLowerCase()) ||
      (s.tags || []).some((t: string) => t.toLowerCase().includes(search.toLowerCase()));
    return matchType && matchSearch;
  });

  const getYouTubeId = (url: string) => {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("youtu.be")) return parsed.pathname.slice(1).split("/")[0];
      if (parsed.hostname.includes("youtube.com")) return parsed.searchParams.get("v") || parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || null;
    } catch { return null; }
    return null;
  };

  const getYoutubeEmbed = (url: string) => {
    const id = getYouTubeId(url);
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
  };

  return (
    <PageLayout>
      <PageHero title="Sermons & Media" subtitle="Watch, listen, and be inspired by God's Word" />

      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row gap-4 mb-10 max-w-3xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search sermons, speakers, topics..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <div className="flex gap-2">
              {(["all", "video", "audio"] as MediaType[]).map((t) => (
                <Button key={t} variant={filter === t ? "default" : "outline"} size="sm" onClick={() => setFilter(t)}
                  className={filter === t ? "bg-accent text-accent-foreground" : ""}>
                  {t === "all" ? "All" : t === "video" ? <><Video className="h-4 w-4 mr-1" /> Video</> : <><Headphones className="h-4 w-4 mr-1" /> Audio</>}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((sermon, i) => (
              <motion.div key={sermon.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="group rounded-xl bg-card border border-border overflow-hidden hover:border-accent hover:shadow-gold transition-all">
                <div className="aspect-video bg-secondary flex items-center justify-center relative overflow-hidden">
                  {sermon.sermon_type === "video" && sermon.video_url && getYoutubeEmbed(sermon.video_url) ? (
                    playingId === sermon.id ? (
                      <iframe src={getYoutubeEmbed(sermon.video_url)!} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen title={sermon.title} />
                    ) : (
                      <button type="button" onClick={() => setPlayingId(sermon.id)} className="relative w-full h-full group/thumb" aria-label={`Play ${sermon.title}`}>
                        <img src={sermon.thumbnail || `https://img.youtube.com/vi/${getYouTubeId(sermon.video_url)}/hqdefault.jpg`} alt={`${sermon.title} YouTube thumbnail`} className="w-full h-full object-cover" loading="lazy" />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover/thumb:bg-black/35 transition-colors"><span className="rounded-full bg-accent text-accent-foreground p-4 shadow-lg"><Play className="h-7 w-7 fill-current" /></span></span>
                      </button>
                    )
                  ) : sermon.sermon_type === "video" ? (
                    <Play className="h-12 w-12 text-muted-foreground/30 group-hover:text-accent group-hover:scale-110 transition-all" />
                  ) : (
                    <Headphones className="h-12 w-12 text-muted-foreground/30 group-hover:text-accent group-hover:scale-110 transition-all" />
                  )}
                  <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-primary/80 text-primary-foreground text-xs font-medium capitalize">
                    {sermon.sermon_type}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold text-foreground mb-1 group-hover:text-accent transition-colors">{sermon.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{sermon.speaker} • {sermon.date_preached}</p>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{sermon.description}</p>
                  {sermon.audio_url && sermon.sermon_type === "audio" && (
                    <audio controls className="w-full mb-3">
                      <source src={sermon.audio_url} />
                    </audio>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {(sermon.tags || []).map((tag: string) => (
                      <span key={tag} className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium">{tag}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg">No sermons found matching your search.</p>
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default Sermons;
