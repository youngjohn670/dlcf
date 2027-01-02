import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";

// Free photos from Unsplash (unsplash.com/license). Swap an ID here to change a header.
const photos: Record<string, string> = {
  "/sermons": "1507692049790-de58290a4334", // worship band on stage
  "/books": "1497633762265-9d179a990aa6", // stack of books
  "/library": "1769092992573-d9b4f25b5c5d", // library shelves
  "/events": "1478147427282-58a87a120781", // raised hands
  "/live": "1637615739656-ca10c4285c88", // stage lights
  "/about": "1543702404-38c2035462ad", // people gathered
  "/contact": "1438232992991-995b7058bbb3", // hands and people
};

interface PageHeroProps {
  title: string;
  subtitle?: string;
}

const PageHero = ({ title, subtitle }: PageHeroProps) => {
  const { pathname } = useLocation();
  const photo = photos["/" + pathname.split("/")[1].replace("livestream", "live").replace("live-stream", "live")];

  return (
    <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-28">
      {photo && (
        <img src={`https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=1600&q=60`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      )}
      <div className="relative container mx-auto px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-primary-foreground/70 text-lg max-w-2xl mx-auto"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
    </section>
  );
};

export default PageHero;
