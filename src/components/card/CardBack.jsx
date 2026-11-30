import { useRef, useState, useEffect } from 'react';
import { TEMPLATE_WIDTH, TEMPLATE_HEIGHT, CARD_ASPECT_RATIO } from '../../utils/constants';
import { formatCardDate } from '../../utils/formatters';

export default function CardBack({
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
    ? 'outline outline-1 outline-dashed outline-red-500/70'
    : '';

  const hindiFont = '"Noto Sans Devanagari", sans-serif';
  const englishFont = '"Times New Roman", Georgia, serif';

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#F1F1EB] select-none ${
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
          backgroundColor: '#F1F1EB',
          color: '#111111',
          padding: '44px 66px 36px 66px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
        className="relative"
      >
        {/* Top Row: Hindi Address (Left) + English Address (Right) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '40px',
          }}
          className={guideClass}
        >
          <div
            style={{
              fontFamily: hindiFont,
              fontSize: '23px',
              lineHeight: 1.42,
              fontWeight: 500,
              width: '420px',
            }}
          >
            <div>पता :</div>
            <div>क्षेत्रीय पासपोर्ट कार्यालय, तीसरा</div>
            <div>तल्ला, ग्लैक्सिया मॉल, रातू रोड, राँची,</div>
            <div>झारखंड – 834005</div>
          </div>

          <div
            style={{
              fontFamily: englishFont,
              fontSize: '24px',
              lineHeight: 1.38,
              fontWeight: 400,
              width: '410px',
            }}
          >
            <div>Address :</div>
            <div>Regional Passport Office, Ranchi,</div>
            <div>3rd Floor, Galaxia Mall, Ratu Road,</div>
            <div>Ranchi, Jharkhand, Pin – 834005</div>
          </div>
        </div>

        {/* Contact Details (Tel & E-mail) */}
        <div
          style={{
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '215px 30px auto',
            rowGap: '8px',
            alignItems: 'baseline',
            fontSize: '25px',
            lineHeight: 1.3,
          }}
          className={guideClass}
        >
          <div style={{ fontFamily: hindiFont, fontWeight: 500 }}>
            दूरभाष / <span style={{ fontFamily: englishFont }}>Tel</span>
          </div>
          <div style={{ fontFamily: englishFont, textAlign: 'center' }}>-</div>
          <div style={{ fontFamily: englishFont }}>0651-2282122</div>

          <div style={{ fontFamily: hindiFont, fontWeight: 500 }}>
            ईमेल / <span style={{ fontFamily: englishFont }}>E-mail</span>
          </div>
          <div style={{ fontFamily: englishFont, textAlign: 'center' }}>-</div>
          <div style={{ fontFamily: englishFont }}>rpo.ranchi@cpo.gov.in</div>
        </div>

        {/* Instructions Heading */}
        <div
          style={{
            textAlign: 'center',
            fontSize: '31px',
            fontWeight: 700,
            lineHeight: 1.25,
            fontFamily: hindiFont,
          }}
          className={guideClass}
        >
          अनुदेश /{' '}
          <span style={{ fontFamily: englishFont, letterSpacing: '0.5px' }}>
            INSTRUCTIONS
          </span>
        </div>

        {/* Hindi Instructions */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: hindiFont,
            fontSize: '21px',
            lineHeight: 1.5,
            fontWeight: 500,
          }}
          className={guideClass}
        >
          <div>
            वैध तिथि समाप्त होने पर कार्ड वापिस करे| इसके खो जाने की रिपोर्ट पुलिस तथा मुख्य सुरक्षा
          </div>
          <div>
            अधिकारी को तत्काल दी जानी चाहिए | इसके खो जाने पर 100/- रु० दंड है |
          </div>
        </div>

        {/* English Instructions */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: englishFont,
            fontSize: '23px',
            lineHeight: 1.4,
            fontWeight: 400,
          }}
          className={guideClass}
        >
          <div>
            Please surrender this card on expiry. Its loss should be reported immediately to the
          </div>
          <div>
            police and the Chief Security Officer. Penalty for loss is Rs. 100/-
          </div>
        </div>

        {/* Bottom-Right Dynamic Date of Issue */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            paddingRight: '46px',
            fontFamily: englishFont,
            fontSize: '25px',
            fontWeight: 400,
            lineHeight: 1.3,
          }}
          className={guideClass}
        >
          Date of issue : {formatCardDate(employee?.dateOfIssue) || '—'}
        </div>
      </div>
    </div>
  );
}
