import { mapsLink, telLink, gmailLink } from "@/lib/links";
import { useContent } from "@/lib/content";
import { Link } from "react-router-dom";
import { Church, Mail, Phone, MapPin, Facebook, Youtube, Instagram } from "lucide-react";

const Footer = () => {
  const c = useContent();
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Church className="h-6 w-6 text-accent" />
              <span className="font-bold text-base font-serif">DLCF, FUW </span>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              A community of believers growing together in faith, love, and service to God and one another.
            </p>
            <div className="flex gap-3 mt-5">
              <a href={c("facebook")} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="p-2 rounded-full bg-primary-foreground/10 hover:bg-accent hover:text-accent-foreground transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href={c("youtube")} target="_blank" rel="noopener noreferrer" aria-label="Youtube" className="p-2 rounded-full bg-primary-foreground/10 hover:bg-accent hover:text-accent-foreground transition-colors">
                <Youtube className="h-4 w-4" />
              </a>
              <a href={c("instagram")} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="p-2 rounded-full bg-primary-foreground/10 hover:bg-accent hover:text-accent-foreground transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2">
              {[
              { to: "/sermons", label: "Sermons" },
              { to: "/books", label: "Books" },
              { to: "/library", label: "Student Library" },
              { to: "/live", label: "Live Stream" },
              { to: "/events", label: "Events" }].
              map((link) =>
              <Link key={link.to} to={link.to} className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">
                  {link.label}
                </Link>
              )}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Contact Us</h4>
            <div className="flex flex-col gap-3 text-sm text-primary-foreground/70">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent flex-shrink-0" />
                <a href={mapsLink(c("address"))} target="_blank" rel="noopener noreferrer" className="hover:text-accent underline-offset-2 hover:underline">{c("address")}</a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent flex-shrink-0" />
                <a href={telLink(c("phone"))} className="hover:text-accent underline-offset-2 hover:underline">{c("phone")}</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent flex-shrink-0" />
                <a href={gmailLink(c("email"))} target="_blank" rel="noopener noreferrer" className="hover:text-accent underline-offset-2 hover:underline">{c("email")}</a>
              </div>
            </div>
          </div>

          {/* Service Times */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Service Times</h4>
            <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
              <p><span className="text-primary-foreground">Sunday Worship:</span> {c("time_sunday")}</p>
              <p><span className="text-primary-foreground">Monday Bible Study:</span> {c("time_monday")}</p>
              <p><span className="text-primary-foreground">Thursday Revival Service:</span> {c("time_thursday")}</p>
            </div>
            <h4 className="font-display text-lg font-semibold mt-6 mb-4">Other Service Times</h4>
            <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
              <p><span className="text-primary-foreground">Koinonia (every Sunday):</span> {c("time_koinonia")}</p>
              <p><span className="text-primary-foreground">Wednesday Prayer Meeting:</span> {c("time_wednesday")}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary-foreground/10 text-center text-sm text-primary-foreground/50">
          © {new Date().getFullYear()} DLCF FUW. All rights reserved.
        </div>
      </div>
    </footer>);

};

export default Footer;