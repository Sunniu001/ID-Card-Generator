/**
 * Generate a clean, realistic SVG passport-style avatar data URL for sample records.
 */
function makeSamplePhoto(initials, bgColor, shirtColor) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="300" viewBox="0 0 240 300">
    <rect width="240" height="300" fill="${bgColor}"/>
    <circle cx="120" cy="105" r="50" fill="#F3C6A5"/>
    <path d="M72 95 C72 55, 168 55, 168 95 C160 72, 80 72, 72 95 Z" fill="#2D2926"/>
    <path d="M35 300 C35 215, 75 185, 120 185 C165 185, 205 215, 205 300 Z" fill="${shirtColor}"/>
    <polygon points="105,185 120,225 135,185" fill="#FFFFFF"/>
    <text x="120" y="272" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="rgba(255,255,255,0.85)">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeSampleSignature(nameText) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="64" viewBox="0 0 240 64">
    <text x="120" y="38" text-anchor="middle" font-family="Georgia, 'Times New Roman', cursive" font-style="italic" font-size="22" fill="#1F2937">${nameText}</text>
    <path d="M40 46 Q 120 52 200 44" stroke="#1F2937" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_EMPLOYEES = [
  {
    id: 'RPO-RNC-001',
    nameHindi: 'राजेश कुमार सिन्हा',
    name: 'Rajesh Kumar Sinha',
    padHindi: 'वरिष्ठ पासपोर्ट सहायक',
    designation: 'Senior Passport Assistant',
    bloodGroup: 'B+',
    dateOfIssue: '2026-01-15',
    validUpto: '2028-12-31',
    photo: makeSamplePhoto('RKS', '#E0ECFF', '#1E3A8A'),
    photoFileName: 'RPO-RNC-001.svg',
    signature: makeSampleSignature('Rajesh K. Sinha'),
    signatureFileName: 'RPO-RNC-001_sign.svg',
  },
  {
    id: 'RPO-RNC-002',
    nameHindi: 'प्रिया कुमारी वर्मा',
    name: 'Priya Kumari Verma',
    padHindi: 'क्षेत्रीय पासपोर्ट अधिकारी',
    designation: 'Regional Passport Officer',
    bloodGroup: 'O+',
    dateOfIssue: '2026-02-01',
    validUpto: '2029-01-31',
    photo: makeSamplePhoto('PKV', '#FCE7F3', '#7C2D12'),
    photoFileName: 'RPO-RNC-002.svg',
  },
  {
    id: 'RPO-RNC-003',
    nameHindi: 'अमित कुमार महतो',
    name: 'Amit Kumar Mahto',
    padHindi: 'कनिष्ठ पासपोर्ट सहायक',
    designation: 'Junior Passport Assistant',
    bloodGroup: 'A+',
    dateOfIssue: '2026-03-10',
    validUpto: '2028-03-09',
    photo: makeSamplePhoto('AKM', '#DCFCE7', '#14532D'),
    photoFileName: 'RPO-RNC-003.svg',
  },
  {
    id: 'RPO-RNC-004',
    nameHindi: 'सुनीता देवी तिर्की',
    name: 'Sunita Devi Tirkey',
    padHindi: 'अधीक्षक',
    designation: 'Superintendent',
    bloodGroup: 'AB+',
    dateOfIssue: '2026-04-05',
    validUpto: '2029-04-04',
    photo: makeSamplePhoto('SDT', '#FEF3C7', '#1E40AF'),
    photoFileName: 'RPO-RNC-004.svg',
  },
  {
    id: 'RPO-RNC-005',
    nameHindi: 'विवेक आनंद मिश्रा',
    name: 'Vivek Anand Mishra',
    padHindi: 'सहायक पासपोर्ट अधिकारी',
    designation: 'Assistant Passport Officer',
    bloodGroup: 'O-',
    dateOfIssue: '2026-05-12',
    validUpto: '2028-12-31',
    photo: makeSamplePhoto('VAM', '#E0E7FF', '#312E81'),
    photoFileName: 'RPO-RNC-005.svg',
  },
  {
    id: 'RPO-RNC-006',
    nameHindi: 'अंजलि सिंह मुंडा',
    name: 'Anjali Singh Munda',
    padHindi: 'सहायक अधीक्षक',
    designation: 'Assistant Superintendent',
    bloodGroup: 'B-',
    dateOfIssue: '2026-06-18',
    validUpto: '2028-06-17',
    photo: null,
    photoFileName: '',
  },
  {
    id: 'RPO-RNC-007',
    nameHindi: 'संजय कुमार यादव',
    name: 'Sanjay Kumar Yadav',
    padHindi: 'वरिष्ठ अधीक्षक',
    designation: 'Senior Superintendent',
    bloodGroup: 'A-',
    dateOfIssue: '2026-07-01',
    validUpto: '2028-06-30',
    photo: makeSamplePhoto('SKY', '#F3E8FF', '#3B0764'),
    photoFileName: 'RPO-RNC-007.svg',
  },
];

