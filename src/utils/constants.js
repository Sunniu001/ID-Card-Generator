// CR80 card dimensions (ISO/IEC 7810 ID-1)
export const CARD_WIDTH_MM = 85.6;
export const CARD_HEIGHT_MM = 54;
export const CARD_ASPECT_RATIO = CARD_WIDTH_MM / CARD_HEIGHT_MM; // ~1.585185

// Template image dimensions (source JPGs are 1024 x 647)
export const TEMPLATE_WIDTH = 1024;
export const TEMPLATE_HEIGHT = 647;

// Blood group options
export const BLOOD_GROUPS = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];

// Supported photo formats
export const PHOTO_FORMATS = ['.jpg', '.jpeg', '.png', '.webp'];

// Official English Designation <-> Hindi Pad (पदनाम) mapping
export const DESIGNATIONS = [
  { english: 'Regional Passport Officer', hindi: 'क्षेत्रीय पासपोर्ट अधिकारी' },
  { english: 'Assistant Passport Officer', hindi: 'सहायक पासपोर्ट अधिकारी' },
  { english: 'Senior Superintendent', hindi: 'वरिष्ठ अधीक्षक' },
  { english: 'Superintendent', hindi: 'अधीक्षक' },
  { english: 'Assistant Superintendent', hindi: 'सहायक अधीक्षक' },
  { english: 'Senior Passport Assistant', hindi: 'वरिष्ठ पासपोर्ट सहायक' },
  { english: 'Junior Passport Assistant', hindi: 'कनिष्ठ पासपोर्ट सहायक' },
  { english: 'Stenographer - II', hindi: 'आशुलिपिक - II' },
  { english: 'Junior Translation Officer', hindi: 'कनिष्ठ अनुवाद अधिकारी' },
];

export function findHindiPad(englishDesignation) {
  if (!englishDesignation) return '';
  const norm = englishDesignation.trim().toLowerCase();
  const match = DESIGNATIONS.find((d) => d.english.toLowerCase() === norm);
  return match ? match.hindi : '';
}

export function findEnglishDesignation(hindiPad) {
  if (!hindiPad) return '';
  const norm = hindiPad.trim();
  const match = DESIGNATIONS.find((d) => d.hindi === norm);
  return match ? match.english : '';
}
