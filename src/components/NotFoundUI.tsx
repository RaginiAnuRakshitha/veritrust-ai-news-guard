import { motion } from "motion/react";

export const NotFoundUI = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 gap-6">
      <div className="relative w-48 h-48">
        {/* Animated Cat */}
        <motion.svg
          viewBox="0 0 200 200"
          className="w-full h-full text-[#b76e79]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {/* Ears */}
          <path d="M50,80 L30,40 L70,70 Z" fill="currentColor" />
          <path d="M150,80 L170,40 L130,70 Z" fill="currentColor" />
          {/* Head */}
          <circle cx="100" cy="100" r="60" fill="currentColor" />
          {/* Eyes - looking up */}
          <motion.g
            animate={{
              y: [-2, 2, -2],
              x: [-1, 1, -1]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <circle cx="70" cy="90" r="10" fill="black" />
            <circle cx="130" cy="90" r="10" fill="black" />
            <circle cx="70" cy="85" r="3" fill="white" />
            <circle cx="130" cy="85" r="3" fill="white" />
          </motion.g>
          {/* Nose & Mouth */}
          <path d="M95,110 L105,110 L100,115 Z" fill="black" />
          <path d="M85,120 Q100,135 115,120" stroke="black" fill="none" strokeWidth="2" />
        </motion.svg>

        {/* Flying Bug */}
        <motion.div
          animate={{
            x: [0, 80, -40, 20, 0],
            y: [0, -100, -20, -120, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-1/2 left-1/2 w-3 h-3 bg-white rounded-full blur-[1px] shadow-[0_0_8px_white]"
        >
          <div className="absolute -left-1 w-2 h-1 bg-white/50 rotate-45 rounded-full" />
          <div className="absolute -right-1 w-2 h-1 bg-white/50 -rotate-45 rounded-full" />
        </motion.div>
      </div>
      
      <div className="text-center">
        <h3 className="text-xl font-bold text-white mb-2">No verified news found</h3>
        <p className="text-gray-400 text-sm">Wait, did a cat eat the evidence or did the truth vanish?</p>
      </div>
    </div>
  );
};
