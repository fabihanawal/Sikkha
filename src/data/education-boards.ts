export interface EducationBoard {
  id: string;
  name_bn: string;
  name_en: string;
  result_url?: string;
}

export const EDUCATION_BOARDS: EducationBoard[] = [
  { id: 'dhaka', name_bn: 'ঢাকা শিক্ষা বোর্ড', name_en: 'Dhaka Education Board', result_url: 'https://dhakaeducationboard.gov.bd' },
  { id: 'rajshahi', name_bn: 'রাজশাহী শিক্ষা বোর্ড', name_en: 'Rajshahi Education Board', result_url: 'https://rajshahieducationboard.gov.bd' },
  { id: 'chattogram', name_bn: 'চট্টগ্রাম শিক্ষা বোর্ড', name_en: 'Chattogram Education Board', result_url: 'https://bise-ctg.portal.gov.bd' },
  { id: 'jashore', name_bn: 'যশোর শিক্ষা বোর্ড', name_en: 'Jashore Education Board', result_url: 'https://www.jashoreboard.gov.bd' },
  { id: 'comilla', name_bn: 'কুমিল্লা শিক্ষা বোর্ড', name_en: 'Cumilla Education Board', result_url: 'https://comillaboard.portal.gov.bd' },
  { id: 'barishal', name_bn: 'বরিশাল শিক্ষা বোর্ড', name_en: 'Barishal Education Board', result_url: 'https://barisalboard.gov.bd' },
  { id: 'sylhet', name_bn: 'সিলেট শিক্ষা বোর্ড', name_en: 'Sylhet Education Board', result_url: 'https://sylhetboard.gov.bd' },
  { id: 'dinajpur', name_bn: 'দিনাজপুর শিক্ষা বোর্ড', name_en: 'Dinajpur Education Board', result_url: 'https://dinajpuroeduboard.gov.bd' },
  { id: 'madrasah', name_bn: 'বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড', name_en: 'Bangladesh Madrasah Education Board', result_url: 'http://www.bmeb.gov.bd' },
  { id: 'technical', name_bn: 'বাংলাদেশ কারিগরি শিক্ষা বোর্ড', name_en: 'Bangladesh Technical Education Board', result_url: 'http://www.bteb.gov.bd' },
];

export const INSTITUTION_TYPES = [
  { id: 'school', name_bn: 'মাধ্যমিক বিদ্যালয় (School)', name_en: 'Secondary School' },
  { id: 'college', name_bn: 'উচ্চ মাধ্যমিক / ডিগ্রি কলেজ (College)', name_en: 'College' },
  { id: 'madrasah', name_bn: 'মাদ্রাসা (Madrasah)', name_en: 'Madrasah' },
  { id: 'technical', name_bn: 'কারিগরি ও ভোকেশনাল (Technical)', name_en: 'Technical & Vocational' },
  { id: 'primary', name_bn: 'প্রাথমিক বিদ্যালয় (Primary School)', name_en: 'Primary School' },
] as const;

export const DEFAULT_BOARD_RESULT_LINKS = [
  { name: 'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড রেজাল্ট (eBoardResults)', url: 'https://eboardresults.com' },
  { name: 'শিক্ষা বোর্ড ফলাফল (Education Board Results)', url: 'http://www.educationboardresults.gov.bd' },
  { name: 'জাতীয় বিশ্ববিদ্যালয় ফলাফল (NU Results)', url: 'http://results.nu.ac.bd' }
];
