import { useRef, useState, useEffect } from 'react';
import { User } from 'lucide-react';
import { TEMPLATE_WIDTH, TEMPLATE_HEIGHT, CARD_ASPECT_RATIO } from '../../utils/constants';
import { formatValidUptoDate } from '../../utils/formatters';

export default function CardFront({ employee, showGuides = false, className = '' }) {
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

  const guideClass = showGuides ? 'outline outline-1 outline-dashed outline-red-500/70 bg-red-500/5' : '';

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-xl shadow-md border border-gray-300 bg-[#EFEEE9] select-none ${className}`}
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
        {/* Fixed Front Card Template */}
        <img
          src="/templates/card-front.jpg"
          alt="ID Card Front Template"
          className="w-full h-full object-cover block pointer-events-none"
          draggable={false}
        />

        {/* Valid Upto (inside red dotted box) */}
        <div
          style={{
            position: 'absolute',
            left: '808px',
            top: '182px',
            width: '160px',
            textAlign: 'center',
            fontFamily: '"Times New Roman", Georgia, serif',
            fontSize: '23px',
            fontWeight: 700,
            lineHeight: 1.1,
            color: '#111827',
            letterSpacing: '0.2px',
            whiteSpace: 'nowrap',
          }}
          className={guideClass}
        >
          {formatValidUptoDate(employee?.validUpto) || '—'}
        </div>

        {/* नाम (Hindi Name) */}
        <div
          style={{
            position: 'absolute',
            left: '300px',
            top: '238px',
            width: '440px',
            fontFamily: '"Noto Sans Devanagari", sans-serif',
            fontSize: '25px',
            fontWeight: 700,
            color: '#111827',
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'visible',
          }}
          className={guideClass}
        >
          {employee?.nameHindi || ''}
        </div>

        {/* Name (English) */}
        <div
          style={{
            position: 'absolute',
            left: '300px',
            top: '281px',
            width: '440px',
            fontFamily: '"Times New Roman", Georgia, serif',
            fontSize: '26px',
            fontWeight: 700,
            color: '#111827',
            textTransform: 'uppercase',
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'visible',
          }}
          className={guideClass}
        >
          {employee?.name || ''}
        </div>

        {/* Employee ID */}
        <div
          style={{
            position: 'absolute',
            left: '300px',
            top: '323px',
            width: '440px',
            fontFamily: '"Times New Roman", Georgia, serif',
            fontSize: '26px',
            fontWeight: 700,
            color: '#111827',
            textTransform: 'uppercase',
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'visible',
          }}
          className={guideClass}
        >
          {employee?.id || ''}
        </div>

        {/* पद (Hindi Designation) */}
        <div
          style={{
            position: 'absolute',
            left: '300px',
            top: '364px',
            width: '440px',
            fontFamily: '"Noto Sans Devanagari", sans-serif',
            fontSize: '25px',
            fontWeight: 700,
            color: '#111827',
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'visible',
          }}
          className={guideClass}
        >
          {employee?.padHindi || ''}
        </div>

        {/* Designation (English) */}
        <div
          style={{
            position: 'absolute',
            left: '300px',
            top: '406px',
            width: '440px',
            fontFamily: '"Times New Roman", Georgia, serif',
            fontSize: '24px',
            fontWeight: 700,
            color: '#111827',
            textTransform: 'uppercase',
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'visible',
          }}
          className={guideClass}
        >
          {employee?.designation || ''}
        </div>

        {/* Blood Group */}
        <div
          style={{
            position: 'absolute',
            left: '300px',
            top: '447px',
            width: '440px',
            fontFamily: '"Times New Roman", Georgia, serif',
            fontSize: '27px',
            fontWeight: 700,
            color: '#111827',
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'visible',
          }}
          className={guideClass}
        >
          {employee?.bloodGroup || ''}
        </div>

        {/* Employee Photograph (inside blue rounded border) */}
        <div
          style={{
            position: 'absolute',
            left: '762px',
            top: '260px',
            width: '200px',
            height: '245px',
            borderRadius: '14px',
            overflow: 'hidden',
            backgroundColor: '#F3F4F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          className={guideClass}
        >
          {employee?.photo ? (
            <img
              src={employee.photo}
              alt={employee.name || 'Employee'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-400">
              <User size={56} strokeWidth={1.5} />
              <span style={{ fontSize: '14px', marginTop: '6px', fontWeight: 500 }}>
                No Photo
              </span>
            </div>
          )}
        </div>

        {/* Employee Signature (transparent ink below photo box) */}
        {employee?.signature && (
          <div
            style={{
              position: 'absolute',
              left: '742px',
              top: '518px',
              width: '240px',
              height: '62px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
            className={guideClass}
          >
            <img
              src={employee.signature}
              alt="Employee Signature"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

