import { useRef, useState, useEffect } from 'react';
import { User } from 'lucide-react';
import { TEMPLATE_WIDTH, TEMPLATE_HEIGHT, CARD_ASPECT_RATIO } from '../../utils/constants';
import { formatValidUptoDate } from '../../utils/formatters';

export default function CardFront({
  employee,
  showGuides = false,
  isExport = false,
  className = '',
}) {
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

  const guideClass = showGuides
    ? 'outline outline-1 outline-dashed outline-red-500/70 bg-red-500/5'
    : '';

  const rows = [
    {
      label: 'नाम',
      labelFont: '"Noto Sans Devanagari", sans-serif',
      labelSize: '25px',
      value: employee?.nameHindi || '',
      valueFont: '"Noto Sans Devanagari", sans-serif',
      valueSize: '25px',
      uppercase: false,
    },
    {
      label: 'Name',
      labelFont: '"Times New Roman", Georgia, serif',
      labelSize: '26px',
      value: employee?.name || '',
      valueFont: '"Times New Roman", Georgia, serif',
      valueSize: '25px',
      uppercase: true,
    },
    {
      label: 'Employee ID',
      labelFont: '"Times New Roman", Georgia, serif',
      labelSize: '26px',
      value: employee?.id || '',
      valueFont: '"Times New Roman", Georgia, serif',
      valueSize: '25px',
      uppercase: true,
    },
    {
      label: 'पद',
      labelFont: '"Noto Sans Devanagari", sans-serif',
      labelSize: '25px',
      value: employee?.padHindi || '',
      valueFont: '"Noto Sans Devanagari", sans-serif',
      valueSize: '25px',
      uppercase: false,
    },
    {
      label: 'Designation',
      labelFont: '"Times New Roman", Georgia, serif',
      labelSize: '26px',
      value: employee?.designation || '',
      valueFont: '"Times New Roman", Georgia, serif',
      valueSize: '24px',
      uppercase: true,
    },
    {
      label: 'Blood Group',
      labelFont: '"Times New Roman", Georgia, serif',
      labelSize: '26px',
      value: employee?.bloodGroup || '',
      valueFont: '"Times New Roman", Georgia, serif',
      valueSize: '26px',
      uppercase: true,
    },
  ];

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#EFEEE9] select-none ${
        isExport ? '' : 'shadow-md border border-gray-300'
      } ${className}`}
      style={{ aspectRatio: `${CARD_ASPECT_RATIO}`, borderRadius: 0 }}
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
        {/* Fixed Front Card Background Template */}
        <img
          src="/templates/card-front.png"
          alt="ID Card Front Template"
          className="w-full h-full object-cover block pointer-events-none"
          draggable={false}
        />

        {/* Crisp Vector Top & Bottom Blue Bands (#004AAD) to prevent raster pixelation */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '42px',
            backgroundColor: '#004AAD',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '40px',
            backgroundColor: '#004AAD',
          }}
        />

        {/* Valid Upto (inside red dotted box, exact center of 807..967 x 176..221) */}
        <div
          style={{
            position: 'absolute',
            left: '807px',
            top: '179px',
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

        {/* Employee Details Grid (Labels + Colons + Dynamic Values) */}
        <div
          style={{
            position: 'absolute',
            left: '52px',
            top: '238px',
            width: '685px',
            display: 'grid',
            gridTemplateColumns: '215px 24px 1fr',
            rowGap: '10px',
            alignItems: 'baseline',
          }}
          className={guideClass}
        >
          {rows.map((row) => (
            <div key={row.label} style={{ display: 'contents' }}>
              <div
                style={{
                  fontFamily: row.labelFont,
                  fontSize: row.labelSize,
                  fontWeight: 700,
                  color: '#111827',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  overflow: 'visible',
                }}
              >
                {row.label}
              </div>
              <div
                style={{
                  fontFamily: '"Times New Roman", Georgia, serif',
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#111827',
                  lineHeight: 1.3,
                  textAlign: 'center',
                }}
              >
                :
              </div>
              <div
                style={{
                  fontFamily: row.valueFont,
                  fontSize: row.valueSize,
                  fontWeight: 700,
                  color: '#111827',
                  textTransform: row.uppercase ? 'uppercase' : 'none',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  overflow: 'visible',
                  paddingLeft: '4px',
                }}
              >
                {row.value}
              </div>
            </div>
          ))}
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
