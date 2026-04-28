import { motion, AnimatePresence } from "motion/react";

export const IceCubeLoader = ({ isOffline = false }: { isOffline?: boolean }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <div className="relative w-24 h-24">
        <motion.div
          animate={{
            borderRadius: ["8px", "50%", "8px"],
            scale: [1, 0.8, 1],
            rotate: [0, 90, 0],
            opacity: [1, 0.5, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="ice-cube w-full h-full"
        />
        <motion.div
          animate={{
            y: [0, 10, 0],
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
          }}
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-2 bg-blue-400/20 blur-sm rounded-full"
        />
      </div>
      <motion.p
        animate={{ opacity: [1, 0.5, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="text-[#b76e79] font-medium tracking-widest uppercase text-xs"
      >
        {isOffline ? "No connection – cannot verify news" : "Verifying Truth..."}
      </motion.p>
    </div>
  );
};

export const DiamondLoader = () => {
  const shapes = ["circle", "triangle", "square", "diamond"];
  
  return (
    <div className="flex items-center gap-2">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{
            scale: [1, 1.2, 1],
            borderRadius: ["50%", "20%", "50%"],
            rotate: [0, 45, 90, 135, 180],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.2,
          }}
          className="w-2 h-2 bg-[#b76e79]"
        />
      ))}
    </div>
  );
};
