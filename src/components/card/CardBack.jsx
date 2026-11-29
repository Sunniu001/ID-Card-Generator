import { useRef, useState, useEffect } from 'react';
import { TEMPLATE_WIDTH, TEMPLATE_HEIGHT, CARD_ASPECT_RATIO } from '../../utils/constants';
import { formatCardDate } from '../../utils/formatters';

export default function CardBack({ employee, showGuides = false, className = '' }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / TEMPLATE_WIDTH);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const guideClass = showGuides ? 'outline outline-1 outline-dashed outline-red-500/70' : '';

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-xl shadow-md border border-gray-300 bg-[#EEEDE8] select-none ${className}`}
      style={{ aspectRatio: `${CARD_ASPECT_RATIO}` }}
    >
      <div
        style={{
          width: `${TEMPLATE_WIDTH}px`,
          height: `${TEMPLATE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="relative"
      >
        {/* Fixed Back Card Template (updated mockup with non-overlapping Hindi PIN code) */}
        <img
          src="/templates/card-back.png"
          alt="ID Card Back Template"
          className="w-full h-full object-fill block pointer-events-none"
          draggable={false}
        />

        {/* Dynamic Date of Issue aligned with template label */}
        <div
          style={{
            position: 'absolute',
            left: '790px',
            top: '560px',
            fontFamily: '"Times New Roman", Georgia, serif',
            fontSize: '24px',
            fontWeight: 400,
            lineHeight: 1.35,
            color: '#111111',
            whiteSpace: 'nowrap',
            overflow: 'visible',
          }}
          className={guideClass}
        >
          {formatCardDate(employee?.dateOfIssue) || '—'}
        </div>
      </div>
    </div>
  );
}
