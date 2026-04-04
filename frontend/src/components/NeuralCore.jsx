import React from 'react';
import { motion } from 'framer-motion';

const NeuralCore = ({ loading, onClick, size = "180px", isButton = false }) => {
  const containerSize = parseInt(size);
  const coreSize = containerSize * 0.77;
  const glowSize = containerSize * 1.2;

  return (
    <motion.div 
      className="neural-core-wrapper" 
      onClick={isButton ? onClick : undefined}
      whileHover={isButton ? { scale: 1.1 } : {}}
      whileTap={isButton ? { scale: 0.9 } : {}}
      style={{ 
        position: 'relative', 
        width: size, 
        height: size, 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: isButton ? 'pointer' : 'default',
        zIndex: 10
      }}
    >
      {/* Outer Glow Halo */}
      <motion.div
        animate={{ 
          scale: loading ? [1, 1.2, 1] : [1, 1.05, 1],
          opacity: loading ? [0.4, 0.7, 0.4] : [0.2, 0.3, 0.2] 
        }}
        transition={{ repeat: Infinity, duration: loading ? 1.5 : 4, ease: "easeInOut" }}
        style={{
          position: 'absolute',
          width: glowSize,
          height: glowSize,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0, 242, 255, 0.15) 0%, transparent 70%)',
          filter: 'blur(20px)',
          pointerEvents: 'none'
        }}
      />

      {/* Main Sphere Container */}
      <motion.div
        animate={{ 
          rotate: 360,
          scale: loading ? [1, 1.1, 1] : 1
        }}
        transition={{ 
          rotate: { repeat: Infinity, duration: 20, ease: "linear" },
          scale: { repeat: Infinity, duration: 2, ease: "easeInOut" }
        }}
        style={{
          width: coreSize,
          height: coreSize,
          borderRadius: '50%',
          position: 'relative',
          overflow: 'hidden',
          background: '#050505',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: 'inset 0 0 40px rgba(0, 242, 255, 0.1), 0 0 20px rgba(0, 0, 0, 0.5)'
        }}
      >
        {/* Filament Nebula Layers */}
        <motion.div
          animate={{ 
            rotate: -360,
            opacity: loading ? [0.6, 0.9, 0.6] : 0.6
          }}
          transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
          style={{
            position: 'absolute',
            top: '-20%', left: '-20%', right: '-20%', bottom: '-20%',
            background: 'radial-gradient(circle at 30% 30%, rgba(112, 0, 255, 0.4) 0%, transparent 60%), radial-gradient(circle at 70% 70%, rgba(0, 242, 255, 0.4) 0%, transparent 60%)',
            filter: 'blur(15px)',
            mixBlendMode: 'screen'
          }}
        />

        {/* Central Glowing Core */}
        <motion.div
          animate={{ 
            scale: loading ? [1, 1.3, 1] : [1, 1.1, 1],
            opacity: loading ? [0.8, 1, 0.8] : 0.7
          }}
          transition={{ repeat: Infinity, duration: loading ? 0.8 : 3, ease: "easeInOut" }}
          style={{
            position: 'absolute',
            top: '50%', left: '50%',
            width: `${containerSize * 0.22}px`, height: `${containerSize * 0.22}px`,
            background: 'radial-gradient(circle, #ffffff 0%, #00f2ff 50%, transparent 100%)',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 0 30px rgba(0, 242, 255, 0.6)',
            zIndex: 2
          }}
        />

        {/* Fresnel / Rim Highlight */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          borderRadius: '50%',
          boxShadow: 'inset 0 0 20px rgba(255, 255, 255, 0.3), inset 0 10px 20px rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none',
          zIndex: 3
        }} />
      </motion.div>
    </motion.div>
  );
};

export default NeuralCore;
