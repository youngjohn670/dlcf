import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Play, BookOpen, GraduationCap, Radio, ArrowRight, Mail } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import SectionHeading from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero-church.jpg";

const quickLinks = [
{ to: "/sermons", icon: Play, label: "Sermons", desc: "Watch & listen" },
{ to: "/books", icon: BookOpen, label: "Books", desc: "Read & download" },
{ to: "/library", icon: GraduationCap, label: "Library", desc: "Study resources" },
{ to: "/live", icon: Radio, label: "Live Stream", desc: "Join live" }];





const Index = () => {
  return (
    <PageLayout>
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center">
        <div className="absolute inset-0">
          <img src={heroImg} alt="DLCF FUW" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-primary/80 to-primary/60" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl">
            
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm mb-6 font-bold">
              Welcome to DLCF FUW   
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground leading-tight mb-6">
              Growing Together in{" "}
              <span className="text-gradient-gold">Faith & Love</span>
            </h1>
            <p className="text-primary-foreground/80 text-lg md:text-xl mb-8 leading-relaxed">
              Join our community of believers as we worship, learn, and serve together.
              Experience the transforming power of God's grace.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="bg-gradient-gold text-accent-foreground hover:opacity-90 shadow-gold font-semibold">
                <Link to="/sermons">Watch Sermons</Link>
              </Button>
              <Button asChild size="lg" className="bg-gradient-gold text-accent-foreground hover:opacity-90 shadow-gold font-semibold">
                <Link to="/live">Join Live Stream</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {quickLinks.map((link, i) =>
            <motion.div
              key={link.to}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}>
              
                <Link
                to={link.to}
                className="group block p-6 md:p-8 rounded-xl bg-card border border-border hover:border-accent hover:shadow-gold transition-all duration-300 text-center">
                
                  <link.icon className="h-8 w-8 mx-auto mb-3 text-accent group-hover:scale-110 transition-transform" />
                  <h3 className="font-display font-semibold text-foreground mb-1">{link.label}</h3>
                  <p className="text-sm text-muted-foreground">{link.desc}</p>
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Sermon */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <SectionHeading title="Featured Sermon" subtitle="Watch our latest message" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-deep bg-card">
            
            <div className="aspect-video bg-navy flex items-center justify-center">
              <div className="text-center text-primary-foreground/60">
                <Play className="h-16 w-16 mx-auto mb-4 text-accent" />
                <p className="font-display text-xl">Latest sermon will appear here</p>
                <p className="text-sm mt-2">Connect your media to display featured content</p>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">Explore Sermons & Messages</h3>
              <p className="text-muted-foreground text-sm">Watch video messages and listen to uploaded audio teachings.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}>
              
              <SectionHeading title="Our Church" subtitle="" centered={false} />
              <p className="text-muted-foreground leading-relaxed mb-6">
                Deeper Life Campus Fellowship, Federal University Wukari is a vibrant community of believers dedicated to worship, fellowship, and spreading God's love. Founded on the principles of faith, hope, and charity, we welcome everyone to be part of our family.
              
              </p>
              <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
                <Link to="/about">
                  Learn More <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4">
              
              {[
              { label: "Worship & Fellowship", detail: "Grow together in Christ" },
              { label: "Biblical Teaching", detail: "Learn and live God's Word" },
              { label: "Campus Outreach", detail: "Share the Gospel" },
              { label: "Christian Resources", detail: "Study and be equipped" }].map((item) =>
              <div key={item.label} className="p-6 rounded-xl bg-card border border-border text-center">
                  <div className="font-display text-lg font-bold text-accent mb-1">{item.label}</div>
                  <div className="text-sm text-muted-foreground">{item.detail}</div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <SectionHeading title="Upcoming Events" subtitle="Join us for fellowship and worship" />
          <div className="max-w-2xl mx-auto rounded-xl bg-card border border-border p-8 text-center">
            <p className="text-muted-foreground">Upcoming programmes and fellowship events will be published here as they are announced.</p>
          </div>
          <div className="text-center mt-8">
            <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
              <Link to="/events">View All Events <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stay connected */}
      <section className="py-20 bg-gradient-hero">
        <div className="container mx-auto px-4 text-center">
          <Mail className="h-10 w-10 text-accent mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold text-primary-foreground mb-3">Stay Connected</h2>
          <p className="text-primary-foreground/70 mb-8">Reach out to DLCF FUW for fellowship information, enquiries, and updates.</p>
          <Button asChild className="bg-gradient-gold text-accent-foreground hover:opacity-90 shadow-gold"><Link to="/contact">Contact Us</Link></Button>
        </div>
      </section>

    </PageLayout>);

};

export default Index;