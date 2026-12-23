import { motion } from 'framer-motion';

/**
 * ScrollReveal — wraps any element and animates it into view when scrolled to.
 *
 * Usage:
 *   <ScrollReveal>
 *     <div>Any content</div>
 *   </ScrollReveal>
 *
 * Props:
 *   delay   — stagger delay in seconds (default 0)
 *   from    — direction: 'bottom' | 'left' | 'right' | 'top' | 'fade' (default 'bottom')
 *   once    — animate only once (default true)
 */
export default function ScrollReveal({
  children,
  delay   = 0,
  from    = 'bottom',
  once    = true,
  className = '',
}) {
  const dirMap = {
    bottom: { y: 32,  x: 0  },
    top:    { y: -32, x: 0  },
    left:   { y: 0,  x: -32 },
    right:  { y: 0,  x:  32 },
    fade:   { y: 0,  x: 0   },
  };

  const { x, y } = dirMap[from] || dirMap.bottom;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ScrollRevealGroup — staggers children one by one
 *
 * Usage:
 *   <ScrollRevealGroup stagger={0.1}>
 *     <div>Child 1</div>
 *     <div>Child 2</div>
 *   </ScrollRevealGroup>
 */
export function ScrollRevealGroup({ children, stagger = 0.1, className = '' }) {
  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: stagger,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
    >
      {children}
    </motion.div>
  );
}

/**
 * MotionItem — used inside ScrollRevealGroup
 */
export function MotionItem({ children, className = '' }) {
  const item = {
    hidden: { opacity: 0, y: 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}
