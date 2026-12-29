import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookOpen, Download, Search } from "lucide-react";

const categories = ["All", "Theology", "Christian Living", "Leadership", "Ministry", "Devotional"];

const fallbackBooks = [
  { id: "1", title: "Knowing God Deeply", author: "Rev. Samuel Asare", category: "Theology", description: "An exploration of the attributes of God.", cover_image: null, file_url: null },
  { id: "2", title: "The Christian Leader", author: "Pastor James Okoro", category: "Leadership", description: "Principles for leading with integrity.", cover_image: null, file_url: null },
  { id: "3", title: "Daily Bread Devotional", author: "DLCF FUW Team", category: "Devotional", description: "365 days of scripture readings.", cover_image: null, file_url: null },
  { id: "4", title: "Walking in the Spirit", author: "Minister Grace Adeyemi", category: "Christian Living", description: "A practical guide to spirit-filled life.", cover_image: null, file_url: null },
];

const Books = () => {
  const [books, setBooks] = useState<any[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    supabase.from("books").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setBooks(data && data.length > 0 ? data : fallbackBooks);
    });
  }, []);

  const filtered = books.filter((b) => {
    const matchCat = category === "All" || b.category === category;
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <PageLayout>
      <PageHero title="Books & Resources" subtitle="Download and read Christian literature to deepen your faith" />
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search books..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Button key={c} variant={category === c ? "default" : "outline"} size="sm" onClick={() => setCategory(c)}
                  className={category === c ? "bg-accent text-accent-foreground" : ""}>{c}</Button>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((book, i) => (
              <motion.div key={book.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="group rounded-xl bg-card border border-border overflow-hidden hover:border-accent hover:shadow-gold transition-all">
                <div className="aspect-[3/4] bg-secondary flex items-center justify-center overflow-hidden">
                  {book.cover_image ? (
                    <img src={book.cover_image} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen className="h-16 w-16 text-muted-foreground/20 group-hover:text-accent/40 transition-colors" />
                  )}
                </div>
                <div className="p-5">
                  <span className="text-xs font-medium text-accent">{book.category}</span>
                  <h3 className="font-display text-lg font-semibold text-foreground mt-1 mb-1">{book.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">by {book.author}</p>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{book.description}</p>
                  {book.file_url ? (
                    <div className="flex gap-2">
                      <Button asChild size="sm" className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90">
                        <a href={book.file_url} target="_blank" rel="noopener noreferrer"><BookOpen className="h-4 w-4 mr-2" /> Read online</a>
                      </Button>
                      <Button asChild variant="outline" size="sm" className="flex-1 border-accent text-accent hover:bg-accent hover:text-accent-foreground">
                        <a href={book.file_url.startsWith("http") ? `${book.file_url}?download` : book.file_url} download={`${book.title}.pdf`}><Download className="h-4 w-4 mr-2" /> Download</a>
                      </Button>
                    </div>
                  ) : (
                    <Button variant="outline" size="sm" disabled className="w-full">
                      <Download className="h-4 w-4 mr-2" /> Coming Soon
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default Books;
