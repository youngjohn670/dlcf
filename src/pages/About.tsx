import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import SectionHeading from "@/components/shared/SectionHeading";
import { supabase } from "@/integrations/supabase/client";
import aboutImg from "@/assets/about-church.jpg";
import { Heart, Eye, Target, Users } from "lucide-react";

const values = [
  { icon: Heart, title: "Love", desc: "We love God and love people with all our hearts." },
  { icon: Eye, title: "Vision", desc: "To raise a generation of spirit-filled, purpose-driven believers." },
  { icon: Target, title: "Mission", desc: "Equipping saints for the work of ministry through the Word." },
  { icon: Users, title: "Community", desc: "Building authentic relationships rooted in Christ." },
];

const About = () => {
  const [leaders, setLeaders] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("leaders").select("*").order("display_order").then(({ data }) => {
      setLeaders(data || []);
    });
  }, []);

  // Fallback leaders if none in DB
  const displayLeaders = leaders.length > 0 ? leaders : [
    { id: "1", name: "Pastor James Okoro", position: "General Coordinator", photo_url: null },
    { id: "2", name: "Minister Grace Adeyemi", position: "Associate Coordinator", photo_url: null },
    { id: "3", name: "Deaconess Ruth Mensah", position: "Sister Welfare Coordinator", photo_url: null },
    { id: "4", name: "Brother David Asante", position: "Maintenance / Technical Director", photo_url: null },
  ];

  return (
    <PageLayout>
      <PageHero title="About Us" subtitle="Learn more about DLCF FUW and our leadership" />

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">Our Story</h2>
              <div className="h-1 w-16 bg-gradient-gold rounded-full mb-6" />
              <p className="text-muted-foreground leading-relaxed mb-4">
                DLCF FUW was founded with a vision to create a welcoming space where people from all walks of life
                can encounter God's transforming love. What started as a small prayer meeting has grown into a vibrant
                community of hundreds of believers.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Through decades of faithful ministry, we have remained committed to Biblical teaching, heartfelt worship,
                and genuine community. Our doors are open to everyone seeking to grow in their relationship with God.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-2xl overflow-hidden shadow-deep">
              <img src={aboutImg} alt="DLCF FUW community" className="w-full h-80 object-cover" />
            </motion.div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-xl bg-card border border-border text-center group hover:border-accent hover:shadow-gold transition-all">
                <v.icon className="h-8 w-8 mx-auto mb-3 text-accent group-hover:scale-110 transition-transform" />
                <h3 className="font-display font-semibold text-foreground mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <SectionHeading title="Church Leadership" subtitle="Meet the team guiding our congregation" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {displayLeaders.map((leader, i) => (
              <motion.div key={leader.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="group rounded-xl bg-card border border-border overflow-hidden hover:border-accent hover:shadow-gold transition-all">
                <div className="aspect-square bg-secondary flex items-center justify-center overflow-hidden">
                  {leader.photo_url ? (
                    <img src={leader.photo_url} alt={leader.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <Users className="h-16 w-16 text-muted-foreground/30 group-hover:text-accent/50 transition-colors" />
                  )}
                </div>
                <div className="p-5 text-center">
                  <h3 className="font-display font-semibold text-foreground mb-1">{leader.name}</h3>
                  <p className="text-sm text-accent font-medium">{leader.position}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default About;
