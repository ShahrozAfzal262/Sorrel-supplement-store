import { useEffect, useRef } from 'react';

// Sets data-seen on an element the first time it comes into view. CSS does the rest.
export function useReveal(margin = '0px 0px -18% 0px') {
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      entry.target.setAttribute('data-seen', '');
      io.disconnect();
    }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return ref;
}
