import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
import dlcfLogo from "@/assets/dlcf-logo.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={dlcfLogo} alt="DLCF logo" className="h-12 w-12 rounded-full object-contain bg-white" />
              <span className="font-bold text-base font-serif">DLCF, FUW</span>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              A community of believers growing together in faith, love, and service to God and one another.
            </p>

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
                <span>Dlcf auditorium opp. student drive, fuw                    </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent flex-shrink-0" />
                <span>0913 022 9420</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent flex-shrink-0" />
                <span>fuwdlcf@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Service Times */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Service Times</h4>
            <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
              <p><span className="text-primary-foreground">Sunday Worship:</span> 9:00 AM</p>
              <p><span className="text-primary-foreground">Monday Bible Study:</span> 5:50 PM</p>
              <p><span className="text-primary-foreground">Wednesday Prayer Meeting:</span> 6:00 PM</p>
              <p><span className="text-primary-foreground">Thursday Revival Service:</span> 5:50 PM</p>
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