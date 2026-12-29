import { motion } from "framer-motion";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
  gold?: boolean;
}

const SectionHeading = ({ title, subtitle, centered = true, gold = false }: SectionHeadingProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`mb-12 ${centered ? "text-center" : ""}`}
    >
      <h2 className={`font-display text-3xl md:text-4xl font-bold mb-3 ${gold ? "text-gradient-gold" : "text-foreground"}`}>
        {title}
      </h2>
      {subtitle && (
        <p className="text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
      )}
      <div className={`mt-4 h-1 w-16 bg-gradient-gold rounded-full ${centered ? "mx-auto" : ""}`} />
    </motion.div>
  );
};

export default SectionHeading;
