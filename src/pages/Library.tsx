import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download, Search, FileText } from "lucide-react";

const libCategories = ["All", "Theology", "Christian Living", "Leadership", "Ministry Training", "Bible Study", "Academic"];

const fallbackResources = [
  { id: "1", title: "Systematic Theology Vol. 1", category: "Theology", description: "Comprehensive study of foundational theological doctrines.", file_url: null },
  { id: "2", title: "Effective Bible Study Methods", category: "Bible Study", description: "Learn proven techniques for deeper scripture engagement.", file_url: null },
  { id: "3", title: "Church Leadership Manual", category: "Leadership", description: "A guide for aspiring and current church leaders.", file_url: null },
  { id: "4", title: "Ministry Training Handbook", category: "Ministry Training", description: "Essential curriculum for those preparing for ministry.", file_url: null },
  { id: "5", title: "Christian Ethics in Modern Society", category: "Academic", description: "Exploring moral challenges through a Biblical lens.", file_url: null },
  { id: "6", title: "Living with Purpose", category: "Christian Living", description: "Discovering and fulfilling your God-given purpose.", file_url: null },
];

const Library = () => {
  const [resources, setResources] = useState<any[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    supabase.from("library_resources").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setResources(data && data.length > 0 ? data : fallbackResources);
    });
  }, []);

  const filtered = resources.filter((r) => {
    const matchCat = category === "All" || r.category === category;
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <PageLayout>
      <PageHero title="Student Library" subtitle="Academic and spiritual resources for growing disciples" />
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-4 mb-10">
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search library resources..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <div className="flex flex-wrap gap-2">
              {libCategories.map((c) => (
                <Button key={c} variant={category === c ? "default" : "outline"} size="sm" onClick={() => setCategory(c)}
                  className={category === c ? "bg-accent text-accent-foreground" : ""}>{c}</Button>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((res, i) => (
              <motion.div key={res.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="group p-5 rounded-xl bg-card border border-border hover:border-accent hover:shadow-gold transition-all">
                <div className="flex items-start gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <FileText className="h-5 w-5 text-accent" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs font-medium text-accent">{res.category}</span>
                    <h3 className="font-display font-semibold text-foreground text-sm mt-0.5">{res.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{res.description}</p>
                {res.file_url ? (
                  <a href={res.file_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground">
                      <Download className="h-3 w-3 mr-2" /> Download
                    </Button>
                  </a>
                ) : (
                  <Button variant="outline" size="sm" disabled className="w-full">
                    <Download className="h-3 w-3 mr-2" /> Coming Soon
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default Library;
