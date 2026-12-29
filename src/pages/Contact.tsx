import { mapsLink, telLink, gmailLink } from "@/lib/links";
import { useContent } from "@/lib/content";
import { motion } from "framer-motion";
import PageLayout from "@/components/layout/PageLayout";
import PageHero from "@/components/shared/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, Send } from "lucide-react";

const Contact = () => {
  const c = useContent();
  return (
    <PageLayout>
      <PageHero title="Contact Us" subtitle="We'd love to hear from you" />

      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h2 className="font-display text-2xl font-bold text-foreground mb-6">Send a Message</h2>
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="First Name" />
                  <Input placeholder="Last Name" />
                </div>
                <Input placeholder="Email Address" type="email" />
                <Input placeholder="Subject" />
                <Textarea placeholder="Your message..." className="min-h-[120px]" />
                <Button className="bg-gradient-gold text-accent-foreground hover:opacity-90 shadow-gold w-full">
                  <Send className="h-4 w-4 mr-2" /> Send Message
                </Button>
              </form>
            </motion.div>

            {/* Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <h2 className="font-display text-2xl font-bold text-foreground mb-6">Get in Touch</h2>
              {[
                { icon: MapPin, label: "Address", value: c("address"), href: mapsLink(c("address")) },
                { icon: Phone, label: "Phone", value: c("phone"), href: telLink(c("phone")) },
                { icon: Mail, label: "Email", value: c("email"), href: gmailLink(c("email")) },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-accent/10">
                    <item.icon className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">{item.label}</h4>
                    <a href={item.href} target={item.href.startsWith("tel:") ? undefined : "_blank"} rel="noopener noreferrer" className="text-sm text-muted-foreground underline underline-offset-2 hover:text-accent">{item.value}</a>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default Contact;
