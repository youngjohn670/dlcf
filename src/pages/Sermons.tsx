import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { youtubeId, youtubeThumbnail } from "@/lib/youtube";
import { Play, Headphones, Video, Search } from "lucide-react";

type MediaType = "all" | "video" | "audio";

const fallbackSermons = [
  { id: "1", title: "Walking by Faith", speaker: "Pastor James", date_preached: "2026-03-02", sermon_type: "video", tags: ["Faith", "Trust"], description: "A powerful message about trusting God in uncertain times." },
  { id: "2", title: "The Power of Prayer", speaker: "Minister Grace", date_preached: "2026-02-23", sermon_type: "audio", tags: ["Prayer", "Devotion"], description: "Discover how prayer transforms your relationship with God." },
  { id: "3", title: "Leadership God's Way", speaker: "Pastor James", date_preached: "2026-02-16", sermon_type: "video", tags: ["Leadership", "Ministry"], description: "Biblical principles for servant leadership." },
  { id: "4", title: "Grace Upon Grace", speaker: "Pastor James", date_preached: "2026-02-09", sermon_type: "audio", tags: ["Grace", "Salvation"], description: "Understanding the depths of God's unmerited favor." },
  { id: "5", title: "The Armor of God", speaker: "Brother David", date_preached: "2026-02-02", sermon_type: "video", tags: ["Spiritual Warfare"], description: "Equipping yourself for spiritual battles." },
  { id: "6", title: "Joy in the Journey", speaker: "Minister Grace", date_preached: "2026-01-26", sermon_type: "audio", tags: ["Joy", "Christian Living"], description: "Finding true joy regardless of circumstances." },
];

const Sermons = () => {
  const [sermons, setSermons] = useState<any[]>([]);
  const [filter, setFilter] = useState<MediaType>("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("sermons").select("*").order("date_preached", { ascending: false }).then(({ data }) => {
      setSermons(data && data.length > 0 ? data : fallbackSermons);
    });
  }, []);

  const filtered = sermons.filter((s) => {
    const matchType = filter === "all" || s.sermon_type === filter;
    const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.speaker.toLowerCase().includes(search.toLowerCase()) ||
      (s.tags || []).some((t: string) => t.toLowerCase().includes(search.toLowerCase()));
    return matchType && matchSearch && (category === "all" || (s.category ?? "message") === category);
  });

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

          <div className="flex flex-wrap justify-center gap-2 -mt-6 mb-10">
            {[["all", "All categories"], ["message", "Messages"], ["choir", "Choir ministrations"]].map(([key, label]) => (
              <Button key={key} size="sm" variant={category === key ? "default" : "outline"} onClick={() => setCategory(key)} className={category === key ? "bg-accent text-accent-foreground" : ""}>{label}</Button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((sermon, i) => (
              <motion.div key={sermon.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="group rounded-xl bg-card border border-border overflow-hidden hover:border-accent hover:shadow-gold transition-all">
                <div className="aspect-video bg-secondary flex items-center justify-center relative overflow-hidden">
                  {(() => {
                    const id = sermon.video_url ? youtubeId(sermon.video_url) : null;
                    if (!id) {
                      const Icon = sermon.sermon_type === "video" ? Play : Headphones;
                      return <Icon className="h-12 w-12 text-muted-foreground/30" />;
                    }
                    if (playing === sermon.id) {
                      return <iframe src={`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1`} className="w-full h-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen title={sermon.title} />;
                    }
                    return (
                      <button type="button" onClick={() => setPlaying(sermon.id)} aria-label={`Play ${sermon.title}`} className="absolute inset-0">
                        <img src={sermon.thumbnail || youtubeThumbnail(id)} alt="" className="w-full h-full object-cover" />
                        <Play className="absolute inset-0 m-auto h-14 w-14 rounded-full bg-primary/80 p-3 text-primary-foreground" />
                      </button>
                    );
                  })()}
                  <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-primary/80 text-primary-foreground text-xs font-medium capitalize">
                    {sermon.sermon_type}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold text-foreground mb-1 group-hover:text-accent transition-colors">{sermon.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{sermon.speaker} • {sermon.date_preached}</p>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{sermon.description}</p>
                  {sermon.audio_url && sermon.sermon_type === "audio" && (
                    <audio controls preload="metadata" className="w-full mb-3">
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
