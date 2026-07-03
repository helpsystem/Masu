import React, { useRef } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "motion/react";

interface MasuLogoProps {
  className?: string;
  size?: number;
  withText?: boolean;
  textColor?: string;
  animate?: boolean;
}

export default function MasuLogo({ 
  className = "", 
  size = 40, 
  withText = false,
  textColor = "text-sage-800",
  animate = true
}: MasuLogoProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Mouse position normalized motion values (-0.5 to 0.5)
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Interactive 3D tilt rotation mapping
  const rotateX = useTransform(y, [-0.5, 0.5], [20, -20]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-20, 20]);

  // Spring physics config for smooth, non-jerky motion
  const springConfig = { damping: 20, stiffness: 220, mass: 0.6 };
  const smoothRotateX = useSpring(rotateX, springConfig);
  const smoothRotateY = useSpring(rotateY, springConfig);

  // Interactive 3D Parallax offset for hands (floating relative to background sphere)
  const parallaxX = useTransform(x, [-0.5, 0.5], [-5, 5]);
  const parallaxY = useTransform(y, [-0.5, 0.5], [-5, 5]);
  const smoothParallaxX = useSpring(parallaxX, springConfig);
  const smoothParallaxY = useSpring(parallaxY, springConfig);

  // Scale up slightly and tilt on hover/touch
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) / rect.width - 0.5;
    const mouseY = (e.clientY - rect.top) / rect.height - 0.5;
    
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    // Smoothly spring back to center
    x.set(0);
    y.set(0);
  };

  // SVG paths representing the two detailed hands
  const upperHandVariants = {
    initial: { x: -3, y: -3, opacity: 0.9 },
    animate: { 
      x: [0, -1.5, 0], 
      y: [0, -1, 0],
      opacity: 1,
      transition: {
        duration: 4.5,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "easeInOut"
      }
    }
  };

  const lowerHandVariants = {
    initial: { x: 3, y: 3, opacity: 0.9 },
    animate: { 
      x: [0, 1.5, 0], 
      y: [0, 1, 0],
      opacity: 1,
      transition: {
        duration: 4.5,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`} id="masu_logo_wrapper">
      <motion.div 
        ref={ref}
        className="relative flex items-center justify-center shrink-0 rounded-full select-none cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ 
          width: size, 
          height: size,
          perspective: 1000,
          transformStyle: "preserve-3d",
          rotateX: smoothRotateX,
          rotateY: smoothRotateY
        }}
        whileHover={{ 
          scale: 1.12, 
          boxShadow: "0 25px 45px rgba(13, 148, 136, 0.25)"
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {/* outer premium 3D ring glow */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-teal-500/25 via-sage-400/15 to-transparent blur-[6px] pointer-events-none" />
        
        {/* 3D spherical outer rim */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-teal-950 via-sage-900 to-teal-800 shadow-[inset_0_2.5px_5px_rgba(255,255,255,0.25),_0_12px_24px_rgba(4,47,46,0.3)] border border-white/10 flex items-center justify-center">
          
          {/* Inner 3D Sphere layer */}
          <div className="absolute w-[92%] h-[92%] rounded-full overflow-hidden flex items-center justify-center" style={{ transform: "translateZ(30px)" }}>
            
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full select-none pointer-events-none"
            >
              <defs>
                {/* 3D Sphere lighting gradient */}
                <radialGradient id="sphereGrad" cx="30%" cy="25%" r="68%">
                  <stop offset="0%" stopColor="#2dd4bf" />
                  <stop offset="25%" stopColor="#14b8a6" />
                  <stop offset="60%" stopColor="#0f766e" />
                  <stop offset="90%" stopColor="#115e59" />
                  <stop offset="100%" stopColor="#042f2e" />
                </radialGradient>

                {/* Hand material gradient with gold/ivory hue */}
                <linearGradient id="handGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="45%" stopColor="#fefcf6" />
                  <stop offset="100%" stopColor="#f2e7d5" />
                </linearGradient>

                {/* Highly realistic soft depth drop-shadow for floating hands */}
                <filter id="handShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="2.5" dy="4" stdDeviation="2" floodColor="#011413" floodOpacity="0.75" />
                </filter>

                {/* Glass reflection gloss overlay */}
                <linearGradient id="glassGloss" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
                  <stop offset="35%" stopColor="#ffffff" stopOpacity="0.18" />
                  <stop offset="70%" stopColor="#ffffff" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* 3D Sphere base */}
              <circle cx="50" cy="50" r="48" fill="url(#sphereGrad)" />

              {/* Glossy highlight arch to enhance 3D sphere look */}
              <path 
                d="M 12,35 C 18,20 32,10 50,10 C 68,10 82,20 88,35 C 75,22 62,16 50,16 C 38,16 25,22 12,35 Z" 
                fill="url(#glassGloss)" 
              />

              {/* Floating hands group with dynamic interactive 3D parallax offset */}
              <motion.g 
                filter="url(#handShadow)"
                style={{ x: smoothParallaxX, y: smoothParallaxY, transformStyle: "preserve-3d" }}
              >
                
                {/* Upper Hand reaching left to right */}
                <motion.g
                  variants={animate ? upperHandVariants : undefined}
                  initial={animate ? "initial" : undefined}
                  animate={animate ? "animate" : undefined}
                  fill="url(#handGrad)"
                >
                  <path 
                    d="M 18,34 
                       C 25,28 35,26 45,28 
                       C 55,30 65,36 72,44 
                       C 74,46 78,44 76,41 
                       C 68,31 56,23 42,22 
                       C 30,21 18,24 10,31 
                       C 8,33 10,36 12,35 
                       Z" 
                  />
                  <path 
                    d="M 15,38 
                       C 22,34 32,32 42,33 
                       C 52,34 60,39 68,46 
                       C 73,50 78,53 82,51 
                       C 84,50 85,47 83,45 
                       C 78,41 71,37 64,33 
                       C 56,28 46,26 36,26 
                       C 26,26 16,30 11,36 
                       C 10,37 13,39 15,38 
                       Z" 
                  />
                  <circle cx="20" cy="30" r="1.5" fill="#fdfcf7" />
                </motion.g>
                
                {/* Lower Hand reaching right to left */}
                <motion.g
                  variants={animate ? lowerHandVariants : undefined}
                  initial={animate ? "initial" : undefined}
                  animate={animate ? "animate" : undefined}
                  fill="url(#handGrad)"
                >
                  <path 
                    d="M 82,66 
                       C 75,72 65,74 55,72 
                       C 45,70 35,64 28,56 
                       C 26,54 22,56 24,59 
                       C 32,69 44,77 58,78 
                       C 70,79 82,76 90,69 
                       C 92,67 90,64 88,65 
                       Z" 
                  />
                  <path 
                    d="M 85,62 
                       C 78,66 68,68 58,67 
                       C 48,66 40,61 32,54 
                       C 27,50 22,47 18,49 
                       C 16,50 15,53 17,55 
                       C 22,59 29,63 36,67 
                       C 44,72 54,74 64,74 
                       C 74,74 84,70 89,64 
                       C 90,63 87,61 85,62 
                       Z" 
                  />
                  <circle cx="80" cy="70" r="1.5" fill="#fdfcf7" />
                </motion.g>

              </motion.g>

              {/* Lower gloss glow for secondary light bouncing inside the sphere */}
              <ellipse cx="50" cy="88" rx="20" ry="4" fill="#ffffff" opacity="0.1" filter="blur(1px)" />
            </svg>

          </div>
        </div>
      </motion.div>
      
      {withText && (
        <div className="flex flex-col text-right select-none">
          <span className={`font-bold leading-tight ${textColor} text-sm sm:text-base font-serif italic`}>
            شبکه ماسو
          </span>
          <span className="text-[9px] text-stone-400 font-mono tracking-wider">
            MASU NETWORK
          </span>
        </div>
      )}
    </div>
  );
}
