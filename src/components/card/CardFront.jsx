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

  const hindiFont = '"Noto Sans Devanagari", sans-serif';
  const englishFont = '"Times New Roman", Georgia, serif';

  const rows = [
    {
      label: 'नाम',
      labelFont: hindiFont,
      labelSize: '25px',
      value: employee?.nameHindi || '',
      valueFont: hindiFont,
      valueSize: '25px',
      uppercase: false,
    },
    {
      label: 'Name',
      labelFont: englishFont,
      labelSize: '26px',
      value: employee?.name || '',
      valueFont: englishFont,
      valueSize: '25px',
      uppercase: true,
    },
    {
      label: 'Employee ID',
      labelFont: englishFont,
      labelSize: '26px',
      value: employee?.id || '',
      valueFont: englishFont,
      valueSize: '25px',
      uppercase: true,
    },
    {
      label: 'पद',
      labelFont: hindiFont,
      labelSize: '25px',
      value: employee?.padHindi || '',
      valueFont: hindiFont,
      valueSize: '25px',
      uppercase: false,
    },
    {
      label: 'Designation',
      labelFont: englishFont,
      labelSize: '26px',
      value: employee?.designation || '',
      valueFont: englishFont,
      valueSize: '24px',
      uppercase: true,
    },
    {
      label: 'Blood Group',
      labelFont: englishFont,
      labelSize: '26px',
      value: employee?.bloodGroup || '',
      valueFont: englishFont,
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
        {/* ── Pure CSS background: cream fill + blue top & bottom bars ── */}
        {/* Top Blue Band */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0,
            width: '100%', height: '42px',
            backgroundColor: '#004AAD',
          }}
        />
        {/* Bottom Blue Band */}
        <div
          style={{
            position: 'absolute',
            bottom: 0, left: 0,
            width: '100%', height: '40px',
            backgroundColor: '#004AAD',
          }}
        />

        {/* Emblem of India — vector SVG, crisp at any scale */}
        <img
          src="/templates/emblem.svg"
          alt="Emblem of India"
          draggable={false}
          style={{
            position: 'absolute',
            left: '394px',
            top: '62px',
            width: '58px',
            height: 'auto',
            pointerEvents: 'none',
          }}
        />

        {/* RPO Authority Signature (Manita K.) */}
        <img
          src="/templates/rpo-signature.png"
          alt="RPO Signature"
          draggable={false}
          style={{
            position: 'absolute',
            left: '360px',
            top: '488px',
            width: '300px',
            height: 'auto',
            pointerEvents: 'none',
          }}
        />

        {/* Top-Left Hindi Organization Header */}
        <div
          style={{
            position: 'absolute',
            left: '48px',
            top: '68px',
            width: '295px',
            textAlign: 'right',
            fontFamily: hindiFont,
            fontSize: '21px',
            fontWeight: 500,
            lineHeight: 1.32,
            color: '#111827',
          }}
          className={guideClass}
        >
          <div>भारत सरकार</div>
          <div>विदेश मंत्रालय</div>
          <div>क्षेत्रीय पासपोर्ट कार्यालय, राँची</div>
        </div>

        {/* Top-Right English Organization Header */}
        <div
          style={{
            position: 'absolute',
            left: '502px',
            top: '68px',
            width: '480px',
            textAlign: 'left',
            fontFamily: englishFont,
            fontSize: '22px',
            fontWeight: 700,
            lineHeight: 1.28,
            color: '#111827',
          }}
          className={guideClass}
        >
          <div>GOVERNMENT OF INDIA</div>
          <div>MINISTRY OF EXTERNAL AFFAIRS</div>
          <div>REGIONAL PASSPORT OFFICE, RANCHI</div>
        </div>

        {/* Validity Label (वैध तिथि / VALID UPTO) */}
        <div
          style={{
            position: 'absolute',
            left: '636px',
            top: '166px',
            width: '155px',
            textAlign: 'left',
            color: '#111827',
            lineHeight: 1.25,
          }}
          className={guideClass}
        >
          <div style={{ fontFamily: hindiFont, fontSize: '20px', fontWeight: 500 }}>
            वैध तिथि
          </div>
          <div style={{ fontFamily: englishFont, fontSize: '21px', fontWeight: 500 }}>
            VALID UPTO
          </div>
        </div>

        {/* Valid Upto date — SVG data-URI inside <img> so html2canvas draws it natively
            via ctx.drawImage() with pixel-perfect dominant-baseline="central" centering. */}
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="46" viewBox="0 0 160 46"><rect x="1.5" y="1.5" width="157" height="43" fill="none" stroke="#991B1B" stroke-width="3" stroke-dasharray="4,4"/><text x="80" y="23" text-anchor="middle" dominant-baseline="central" font-family="Times New Roman, Georgia, serif" font-size="23" font-weight="700" fill="#111827" letter-spacing="0.2">${(formatValidUptoDate(employee?.validUpto) || '—').replace(/[<>&]/g, '')}</text></svg>`
          )}`}
          alt="Valid Upto"
          draggable={false}
          style={{
            position: 'absolute',
            left: '807px',
            top: '175px',
            width: '160px',
            height: '46px',
            display: 'block',
            pointerEvents: 'none',
          }}
        />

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
                  fontFamily: englishFont,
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

        {/* Bottom Issuing Authority Label under RPO Signature */}
        <div
          style={{
            position: 'absolute',
            left: '340px',
            top: '571px',
            width: '344px',
            textAlign: 'center',
            fontFamily: hindiFont,
            fontSize: '20px',
            fontWeight: 600,
            lineHeight: 1.25,
            color: '#111827',
            whiteSpace: 'nowrap',
          }}
          className={guideClass}
        >
          क्षेत्रीय पासपोर्ट अधिकारी{' '}
          <span style={{ fontFamily: englishFont }}>(RPO)</span>
        </div>

        {/* Employee Photograph (inside crisp vector blue rounded border) */}
        <div
          style={{
            position: 'absolute',
            left: '759px',
            top: '257px',
            width: '206px',
            height: '251px',
            borderRadius: '16px',
            border: '3px solid #004AAD',
            boxSizing: 'border-box',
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
