import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import dlcfLogo from "@/assets/dlcf-logo.png";

const navLinks = [
{ to: "/", label: "Home" },
{ to: "/about", label: "About" },
{ to: "/sermons", label: "Sermons" },
{ to: "/books", label: "Books" },
{ to: "/library", label: "Library" },
{ to: "/live", label: "Live Stream" },
{ to: "/events", label: "Events" },
{ to: "/contact", label: "Contact" },
  { to: "/admin/login", label: "Admin" }];


const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-hero backdrop-blur-xl border-b border-deep-blue-light/20">
      <div className="container mx-auto px-4 flex items-center h-16 md:h-20 gap-6">
        <Link to="/" className="flex items-center gap-2 group shrink-0">
          <img src={dlcfLogo} alt="DLCF Logo" className="h-10 w-10 object-contain" />
          <span className="flex flex-col whitespace-nowrap">
            <span className="text-primary-foreground group-hover:text-accent transition-colors font-serif font-medium text-base leading-tight">DLCF, FUW</span>
            <span className="text-primary-foreground/70 text-[11px] italic leading-tight">...raising saintly intellectuals...</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? "text-accent bg-accent/15"
                  : "text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex-1" />


        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 text-primary-foreground">
          
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open &&
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="lg:hidden bg-gradient-hero border-b border-deep-blue-light/20 overflow-hidden">
          
            <div className="container mx-auto px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) =>
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
              location.pathname === link.to ?
              "text-accent bg-accent/15" :
              "text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10"}`
              }>
              
                  {link.label}
                </Link>
            )}
            </div>
          </motion.div>
        }
      </AnimatePresence>
    </nav>);

};

export default Navbar;