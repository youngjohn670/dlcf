import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, MapPin, Clock } from "lucide-react";

const fallbackEvents = [
  { id: "1", title: "Sunday Worship Service", event_date: "2026-03-08T08:00:00", location: "Main Sanctuary", description: "Join us for praise, worship, and a powerful message from God's Word." },
  { id: "2", title: "Youth Conference 2026", event_date: "2026-03-20T09:00:00", location: "Fellowship Hall", description: "Three days of worship, teaching, and fellowship for young believers." },
  { id: "3", title: "Easter Celebration", event_date: "2026-04-05T10:00:00", location: "Main Sanctuary", description: "Celebrate the resurrection of our Lord Jesus Christ." },
  { id: "4", title: "Women's Prayer Retreat", event_date: "2026-04-18T09:00:00", location: "Conference Center", description: "A weekend of prayer, fellowship, and spiritual renewal for women." },
  { id: "5", title: "Community Outreach Day", event_date: "2026-05-03T08:00:00", location: "Various Locations", description: "Serve our community through food distribution, cleaning, and evangelism." },
];

const Events = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("events").select("*").order("event_date", { ascending: true }).then(({ data }) => {
      setEvents(data && data.length > 0 ? data : fallbackEvents);
    });
  }, []);

  return (
    <PageLayout>
      <PageHero title="Events" subtitle="Upcoming gatherings, conferences, and special services" />
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="space-y-6">
            {events.map((event, i) => (
              <motion.div key={event.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="group p-6 rounded-xl bg-card border border-border hover:border-accent hover:shadow-gold transition-all">
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  <div className="flex-shrink-0 p-4 rounded-xl bg-accent/10 text-center min-w-[80px]">
                    <Calendar className="h-6 w-6 text-accent mx-auto mb-1" />
                    <span className="text-xs font-medium text-accent">{new Date(event.event_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-xl font-semibold text-foreground mb-2 group-hover:text-accent transition-colors">{event.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{event.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-accent" /> {new Date(event.event_date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                      </span>
                      {event.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-accent" /> {event.location}
                        </span>
                      )}
                    </div>
                  </div>
                  {event.image && (
                    <img src={event.image} alt={event.title} className="w-24 h-24 rounded-lg object-cover flex-shrink-0" />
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

export default Events;
