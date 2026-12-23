import {
  Institution,
  HomeSection,
  Notice,
  NewsItem,
  Teacher,
  Slider,
  ServiceGroup,
  EmergencyNumber,
  PromoItem,
  GalleryItem,
  DocumentItem,
  AdmissionApplication,
  Member,
  CustomPage,
  MenuItem
} from '../types';

export const DEMO_INSTITUTIONS: Institution[] = [
  {
    id: 'inst-namuna-school',
    slug: 'namuna-high-school',
    name_bn: 'নমুনা উচ্চ বিদ্যালয়',
    name_en: 'Namuna High School',
    type: 'school',
    eiin: '123456',
    mpo_code: '987654',
    board: 'rajshahi',
    division: 'rajshahi',
    district: 'naogaon',
    upazila: 'নওগাঁ সদর',
    address: 'কলেজ রোড, সদর, নওগাঁ, বাংলাদেশ',
    phone: '01711000000',
    email: 'info@namunahighschool.edu.bd',
    socials: {
      facebook: 'https://facebook.com',
      youtube: 'https://youtube.com',
      website: 'https://namunahighschool.edu.bd'
    },
    lat: 24.8103,
    lng: 88.9416,
    logo_url: '/demo/school-logo.svg',
    principal_name: 'মোহাম্মদ রফিকুল ইসলাম',
    principal_designation: 'প্রধান শিক্ষক',
    principal_photo_url: '/demo/avatar-placeholder.svg',
    principal_message_bn: 'নমুনা উচ্চ বিদ্যালয়ের ওয়েব পোর্টালে আপনাদের সবাইকে আন্তরিক স্বাগতম। ১৯৫৮ সালে প্রতিষ্ঠিত এই ঐতিহাসিক বিদ্যাপীঠ দীর্ঘ ছয় দশকেরও বেশি সময় ধরে এতদঞ্চলের ভবিষ্যৎ প্রজন্মকে সুনাগরিক, দেশপ্রেমিক ও নৈতিক মূল্যবোধসম্পন্ন মানুষ হিসেবে গড়ে তুলতে নিরলস ভূমিকা পালন করছে। ডিজিটাল বাংলাদেশের স্বপ্ন বাস্তবায়নে আমাদের শিক্ষার্থীরা মেধা ও প্রজ্ঞায় অনন্য দৃষ্টান্ত স্থাপন করছে। আসুন, আমরা সকলে মিলে একটি আলোকিত সমাজ গড়ি।',
    principal_message_en: 'Welcome to the official web portal of Namuna High School. Established in 1958, our institution has been dedicated to cultivating academic excellence and high moral values.',
    established_year: '১৯৫৮',
    stats: {
      students: '১২৫০+',
      teachers: '৪২',
      pass_rate: '৯৮.৫%',
      established: '১৯৫৮'
    },
    history_bn: '১৯৫৮ সালে স্থানীয় শিক্ষানুরাগী বিশিষ্ট ব্যক্তিদের ঐকান্তিক প্রচেষ্টায় নওগাঁ শহরের কেন্দ্রস্থলে এই বিদ্যালয়টি যাত্রা শুরু করে। প্রতিষ্ঠার পর থেকেই বিদ্যালয়টি জাতীয় পর্যায়ে বিতর্ক, খেলাধুলা ও শিক্ষা কার্যক্রমে অনন্য সাফল্য অর্জন করে আসছে।',
    mission_bn: 'আধুনিক বিজ্ঞানসম্মত পাঠদান, নৈতিক চরিত্র গঠন ও সুশৃঙ্খল পাঠ্যক্রমের মাধ্যমে প্রতিটি শিক্ষার্থীর সুপ্ত প্রতিভার পরিপূর্ণ বিকাশ সাধন করা।',
    vision_bn: 'একবিংশ শতাব্দীর উপযোগী দক্ষ, মানবিক ও সৃজনশীল ভবিষ্যৎ নাগরিক তৈরি করা।',
    status: 'active',
    plan: 'premium',
    theme: {
      brand: '#0a5c9e',
      accent: '#1ea0e6',
      soft: '#eef6fc',
      danger: '#dc2626'
    },
    digit_style: 'bn',
    footer_disclaimer: 'এই ওয়েবসাইটে প্রকাশিত সকল নোটিশ ও তথ্য সংশ্লিষ্ট প্রতিষ্ঠান কর্তৃপক্ষের অনুমোদনক্রমে প্রকাশিত। অননুমোদিত অনুলিপি শাস্তিযোগ্য অপরাধ।',
    admission_open_date: '2026-11-01',
    admission_close_date: '2026-12-31',
    is_admission_open: true,
    admission_eligibility_bn: '৬ষ্ঠ ও ৯ম শ্রেণিতে ভর্তির জন্য সরকার নির্ধারিত নীতিমালার আলোকে সরাসরি অনলাইন আবেদনের সুযোগ রয়েছে। আবেদনের জন্য বিগত বার্ষিক পরীক্ষার মার্কশিট ও জন্ম সনদের তথ্য প্রয়োজন।',
    board_result_links: [
      { name: 'রাজশাহী শিক্ষা বোর্ড ফলাফল (Rajshahi Board)', url: 'https://rajshahieducationboard.gov.bd' },
      { name: 'মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড (eBoardResults)', url: 'https://eboardresults.com' }
    ],
    modules: {
      promo: true,
      gallery: true,
      admission: true,
      results: true,
      messages: true,
      customPages: true,
      services: true
    }
  },
  {
    id: 'inst-namuna-college',
    slug: 'namuna-degree-college',
    name_bn: 'নমুনা ডিগ্রি কলেজ',
    name_en: 'Namuna Degree College',
    type: 'college',
    eiin: '654321',
    mpo_code: '456789',
    board: 'rajshahi',
    division: 'rajshahi',
    district: 'rajshahi',
    upazila: 'বোয়ালিয়া',
    address: 'স্টেশন রোড, বোয়ালিয়া, রাজশাহী, বাংলাদেশ',
    phone: '01811000000',
    email: 'principal@namunacollege.edu.bd',
    socials: {
      facebook: 'https://facebook.com',
      youtube: 'https://youtube.com',
      website: 'https://namunacollege.edu.bd'
    },
    lat: 24.3636,
    lng: 88.6241,
    logo_url: '/demo/college-logo.svg',
    principal_name: 'প্রফেসর ড. সৈয়দা আফরোজা পারভীন',
    principal_designation: 'অধ্যক্ষ (প্রিন্সিপাল)',
    principal_photo_url: '/demo/avatar-placeholder.svg',
    principal_message_bn: 'নমুনা ডিগ্রি কলেজের গৌরবময় আঙিনায় আপনাদের স্বাগতম। উচ্চ শিক্ষার ক্ষেত্রে গুণগত উৎকর্ষ এবং গবেষণাভিত্তিক চিন্তাভাবনা প্রসার আমাদের মূল লক্ষ্য। আমাদের সুদক্ষ শিক্ষক পরিষদ এবং আধুনিক সুযোগ-সুবিধা তরুণ প্রজন্মকে বিশ্বমানের শিক্ষায় শিক্ষিত করে তুলছে।',
    principal_message_en: 'Welcome to Namuna Degree College. Our mission is to promote intellectual curiosity and academic excellence in higher education.',
    established_year: '১৯৭২',
    stats: {
      students: '২৮০০+',
      teachers: '৭৫',
      pass_rate: '৯৬.২%',
      established: '১৯৭২'
    },
    history_bn: 'মহান স্বাধীনতার পরপরই ১৯৭২ সালে উচ্চ শিক্ষার বিস্তারকল্পে বরেন্দ্র অঞ্চলে এই কলেজের ভিত্তিপ্রস্তর স্থাপিত হয়। বর্তমানে এখানে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখার পাশাপাশি স্নাতক (পাস) কোর্স চালু রয়েছে।',
    mission_bn: 'উচ্চ শিক্ষায় আধুনিক বৈজ্ঞানিক দৃষ্টিভঙ্গি এবং নেতৃত্ব বিকাশে ছাত্র-ছাত্রীদের উপযোগী করে গড়ে তোলা।',
    vision_bn: 'গবেষণা ও উদ্ভাবনী দক্ষতায় সমৃদ্ধ একটি স্বনামধন্য উচ্চ শিক্ষা প্রতিষ্ঠানে রূপান্তর।',
    status: 'active',
    plan: 'standard',
    theme: {
      brand: '#15803d',
      accent: '#22c55e',
      soft: '#f0fdf4',
      danger: '#dc2626'
    },
    digit_style: 'bn',
    footer_disclaimer: 'নমুনা ডিগ্রি কলেজ কর্তৃক সংরক্ষিত সর্বস্বত্ব। তথ্য প্রযুক্তির যুগে একটি উন্মুক্ত ও নিরপেক্ষ শিক্ষা পরিবেশ বজায় রাখতে আমরা দায়বদ্ধ।',
    admission_open_date: '2026-10-15',
    admission_close_date: '2026-12-15',
    is_admission_open: true,
    admission_eligibility_bn: 'একাদশ শ্রেণিতে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখায় এসএসসি উত্তীর্ণ শিক্ষার্থীদের ভর্তির অনলাইন আবেদন গ্রহণ চলছে।',
    board_result_links: [
      { name: 'জাতীয় বিশ্ববিদ্যালয় ফলাফল পোর্টাল (NU Results)', url: 'http://results.nu.ac.bd' },
      { name: 'শিক্ষা বোর্ড রেজাল্ট (Education Board Results)', url: 'http://www.educationboardresults.gov.bd' }
    ],
    modules: {
      promo: true,
      gallery: true,
      admission: true,
      results: true,
      messages: true,
      customPages: true,
      services: true
    }
  }
];

export const DEMO_HOME_SECTIONS: HomeSection[] = [
  { id: 'sec-hero', section_key: 'hero', title_bn: 'ব্যানার স্লাইডার', title_en: 'Hero Slider', order: 1, visible: true },
  { id: 'sec-notice', section_key: 'notice_board', title_bn: 'নোটিশ বোর্ড ও প্রধানের বাণী', title_en: 'Notice Board & Principal Message', order: 2, visible: true },
  { id: 'sec-services', section_key: 'services', title_bn: 'অনলাইন সেবা ও লিংকসমূহ', title_en: 'Online Services & Links', order: 3, visible: true },
  { id: 'sec-promo', section_key: 'promo', title_bn: 'আমাদের অর্জন ও বিশেষত্ব', title_en: 'Achievements & Promo', order: 4, visible: true },
  { id: 'sec-emergency', section_key: 'emergency', title_bn: 'জরুরি ও গুরুত্বপূর্ণ নম্বর', title_en: 'Emergency Contacts', order: 5, visible: true },
  { id: 'sec-gallery', section_key: 'gallery', title_bn: 'ফটো ও ভিডিও গ্যালারি', title_en: 'Photo & Video Gallery', order: 6, visible: true },
  { id: 'sec-news', section_key: 'news', title_bn: 'সাম্প্রতিক সংবাদ ও কার্যক্রম', title_en: 'Latest News', order: 7, visible: true },
  { id: 'sec-contact', section_key: 'contact', title_bn: 'ক্যাম্পাস লোকেশন ও যোগাযোগ', title_en: 'Campus Location & Contact', order: 8, visible: true }
];

export const DEMO_NOTICES: Notice[] = [
  {
    id: 'notice-1',
    title_bn: '২০২৭ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি বিজ্ঞপ্তি ও আবেদন প্রক্রিয়া',
    title_en: 'Admission Circular & Application Guidelines for Academic Year 2027',
    body: '<p>এতদ্বারা সংশ্লিষ্ট সকলের অবগতির জন্য জানানো যাচ্ছে যে, ২০২৭ শিক্ষাবর্ষে ৬ষ্ঠ হতে ৯ম শ্রেণির খালি আসনে ছাত্র-ছাত্রী ভর্তির অনলাইন আবেদন আগামী ১৫ নভেম্বর ২০২৬ থেকে শুরু হবে।</p><p>আগ্রহী অভিভাবকগণকে আমাদের অনলাইন ভর্তি পোর্টালের মাধ্যমে নির্ভুল তথ্য দিয়ে আবেদন করার জন্য অনুরোধ করা হচ্ছে।</p>',
    category: 'admission',
    attachment_url: '#',
    attachment_name: 'ভর্তি_বিজ্ঞপ্তি_২০২৭.pdf',
    pinned: true,
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
  },
  {
    id: 'notice-2',
    title_bn: 'বার্ষিক পরীক্ষা ২০২৬ এর সংশোধিত সময়সূচি (রুটিন) প্রকাশ সংক্রান্ত',
    title_en: 'Revised Schedule for Annual Examination 2026',
    body: '<p>অত্র বিদ্যালয়ের সকল শিক্ষার্থী ও অভিভাবকদের অবগতির জন্য জানানো যাচ্ছে যে, অনিবার্য কারণবশত আগামী ২০ নভেম্বরের পরীক্ষাটি ২৩ নভেম্বর ২০২৬ তারিখে অনুষ্ঠিত হবে। সংশোধিত পূর্ণাঙ্গ রুটিন নিচে সংযুক্ত করা হলো।</p>',
    category: 'exam',
    attachment_url: '#',
    attachment_name: 'সংশোধিত_পরীক্ষা_রুটিন.pdf',
    pinned: true,
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString()
  },
  {
    id: 'notice-3',
    title_bn: 'অর্ধবার্ষিক মূল্যায়নের চূড়ান্ত ফলাফল ও অভিভাবক সমাবেশ',
    title_en: 'Publication of Half-Yearly Assessment Results & Parents Meeting',
    body: '<p>সকল শ্রেণির অর্ধবার্ষিক মূল্যায়ন ও পরীক্ষার ফলাফল প্রকাশিত হয়েছে। আগামী শনিবার সকাল ১০:০০ ঘটিকায় বিদ্যালয় মিলনায়তনে অভিভাবক সমাবেশ অনুষ্ঠিত হবে।</p>',
    category: 'results',
    attachment_url: '#',
    attachment_name: 'ফলাফল_শীট_২০২৬.pdf',
    pinned: false,
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString()
  },
  {
    id: 'notice-4',
    title_bn: 'শহীদ বুদ্ধিজীবী দিবস ও মহান বিজয় দিবস উদযাপন উপলক্ষে প্রস্তুতি সভা',
    title_en: 'Preparatory Meeting for Victory Day Celebration',
    body: '<p>আগামী ১৬ই ডিসেম্বর মহান বিজয় দিবস যথাযোগ্য মর্যাদায় উদযাপনের লক্ষ্যে বিভিন্ন সাংস্কৃতিক প্রতিযোগিতা ও কুচকাওয়াজের আয়োজন করা হয়েছে। আগ্রহী শিক্ষার্থীদের নিজ নিজ শ্রেণি শিক্ষকের সাথে যোগাযোগের অনুরোধ করা হলো।</p>',
    category: 'notices',
    attachment_url: '#',
    attachment_name: 'বিজয়_দিবস_পরিকল্পনা.pdf',
    pinned: false,
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 140).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 140).toISOString()
  },
  {
    id: 'notice-5',
    title_bn: 'শীতকালীন অবকাশ ও প্রতিষ্ঠান বন্ধ সংক্রান্ত জরুরি বিজ্ঞপ্তি',
    title_en: 'Notice regarding Winter Vacation and Institutional Closure',
    body: '<p>সরকারি নির্দেশনা মোতাবেক আগামী ২৫ ডিসেম্বর হতে ৩১ ডিসেম্বর পর্যন্ত শীতকালীন অবকাশ উপলক্ষে বিদ্যালয়ের সকল শিক্ষা কার্যক্রম বন্ধ থাকবে। ১ জানুয়ারি নতুন বই বিতরণ উৎসব অনুষ্ঠিত হবে।</p>',
    category: 'vacation',
    attachment_url: '#',
    attachment_name: 'ছুটির_নোটিশ.pdf',
    pinned: false,
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString()
  }
];

export const DEMO_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title_bn: 'জাতীয় সৃজনশীল মেধা অন্বেষণ প্রতিযোগিতায় জেলা পর্যায়ে প্রথম স্থান অর্জন',
    title_en: 'First Position in National Creative Talent Hunt District Competition',
    cover_image: '/demo/gallery-3.svg',
    excerpt: 'আমাদের বিদ্যালয়ের নবম শ্রেণির শিক্ষার্থী আব্দুল্লাহ আল মামুন গণিত ও কম্পিউটার বিভাগে নওগাঁ জেলায় প্রথম স্থান লাভ করেছে।',
    body: '<p>শিক্ষা মন্ত্রণালয় কর্তৃক আয়োজিত জাতীয় সৃজনশীল মেধা অন্বেষণ প্রতিযোগিতা ২০২৬-এ আমাদের বিদ্যালয় অনন্য গৌরব অর্জন করেছে। জেলা পর্যায়ে গণিত ও কম্পিউটার বিভাগে নবম শ্রেণির শিক্ষার্থী আব্দুল্লাহ আল মামুন শ্রেষ্ঠ স্থান অধিকার করেছে। প্রধান শিক্ষক ও শিক্ষকবৃন্দ তাকে আন্তরিক অভিনন্দন জানিয়েছেন।</p>',
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
  },
  {
    id: 'news-2',
    title_bn: 'ক্যাম্পাসে নবনির্মিত শেখ রাসেল ডিজিটাল আইসিটি ল্যাবের শুভ উদ্বোধন',
    title_en: 'Inauguration of New Sheikh Russel Digital ICT Lab',
    cover_image: '/demo/gallery-2.svg',
    excerpt: 'আধুনিক ২৫টি উচ্চক্ষমতাসম্পন্ন কম্পিউটার ও দ্রুতগতির ইন্টারনেট সুবিধাসহ নতুন ল্যাব উদ্বোধন করা হয়।',
    body: '<p>আজ সকালে বিদ্যালয় প্রাঙ্গণে সুসজ্জিত শেখ রাসেল ডিজিটাল ল্যাবটির উদ্বোধন করা হয়। এর ফলে শিক্ষার্থীরা আধুনিক কোডিং, গ্রাফিক্স ও ফ্রিল্যান্সিং এর প্রাথমিক প্রশিক্ষণ বিদ্যালয় থেকেই গ্রহণ করতে পারবে।</p>',
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString()
  },
  {
    id: 'news-3',
    title_bn: 'আন্তঃস্কুল ফুটবল টুর্নামেন্টে চ্যাম্পিয়ন ট্রফি অর্জন',
    title_en: 'Championship Trophy in Inter-School Football Tournament',
    cover_image: '/demo/gallery-4.svg',
    excerpt: 'ফাইনাল খেলায় প্রতিদ্বন্দ্বী দলকে ২-১ গোলে হারিয়ে আমাদের ফুটবল দল গৌরবময় জয় অর্জন করে।',
    body: '<p>জেলা স্টেডিয়ামে অনুষ্ঠিত উত্তেজনাপূর্ণ ফাইনাল ম্যাচে আমাদের বিদ্যালয়ের ফুটবল একাদশ চ্যাম্পিয়ন হওয়ার গৌরব অর্জন করেছে। টুর্নামেন্টের সেরা খেলোয়াড় নির্বাচিত হয়েছেন দশম শ্রেণির জাহিদ হাসান।</p>',
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 240).toISOString()
  },
  {
    id: 'news-4',
    title_bn: 'বৃক্ষরোপণ কর্মসূচি ও পরিবেশ সচেতনতা ক্যাম্পেইন অনুষ্ঠিত',
    title_en: 'Tree Plantation & Environmental Awareness Campaign',
    cover_image: '/demo/gallery-1.svg',
    excerpt: 'সবুজ ক্যাম্পাস গড়ার প্রত্যয়ে বিদ্যালয় আঙিনা ও সীমানায় ৫ শতাধিক ফলজ ও বনজ চারা রোপণ করা হয়।',
    body: '<p>রোভার স্কাউটস ও রেড ক্রিসেন্ট যুব দলের সহযোগিতায় এক বর্ণাঢ্য পরিবেশ ক্যাম্পেইন অনুষ্ঠিত হয়। শিক্ষার্থীরা পরিবেশ রক্ষায় প্লাস্টিক বর্জনের শপথ গ্রহণ করে।</p>',
    published: true,
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 360).toISOString()
  }
];

export const DEMO_TEACHERS: Teacher[] = [
  {
    id: 'teacher-1',
    name_bn: 'মোহাম্মদ রফিকুল ইসলাম',
    name_en: 'Md. Rafiqul Islam',
    photo_url: '/demo/avatar-placeholder.svg',
    designation: 'প্রধান শিক্ষক',
    department: 'প্রশাসন ও বিজ্ঞান',
    subject: 'পদার্থবিজ্ঞান',
    phone: '01711-234567',
    email: 'headmaster@namunahighschool.edu.bd',
    is_leader: true,
    show_phone: true,
    sort_order: 1
  },
  {
    id: 'teacher-2',
    name_bn: 'ফারহানা চৌধুরী',
    name_en: 'Farhana Chowdhury',
    photo_url: '/demo/avatar-placeholder.svg',
    designation: 'সহকারী প্রধান শিক্ষক',
    department: 'মানবিক বিভাগ',
    subject: 'ইংরেজি',
    phone: '01712-345678',
    email: 'assistanthead@namunahighschool.edu.bd',
    is_leader: true,
    show_phone: true,
    sort_order: 2
  },
  {
    id: 'teacher-3',
    name_bn: 'মোঃ আনিসুর রহমান',
    name_en: 'Md. Anisur Rahman',
    photo_url: '/demo/avatar-placeholder.svg',
    designation: 'সিনিয়র শিক্ষক',
    department: 'বিজ্ঞান বিভাগ',
    subject: 'রসায়ন ও জীববিজ্ঞান',
    phone: '01713-456789',
    email: 'anisur@namunahighschool.edu.bd',
    is_leader: false,
    show_phone: true,
    sort_order: 3
  },
  {
    id: 'teacher-4',
    name_bn: 'নাসরিন সুলতানা',
    name_en: 'Nasreen Sultana',
    photo_url: '/demo/avatar-placeholder.svg',
    designation: 'সিনিয়র শিক্ষক',
    department: 'বিজ্ঞান বিভাগ',
    subject: 'উচ্চতর গণিত',
    phone: '01714-567890',
    email: 'nasreen@namunahighschool.edu.bd',
    is_leader: false,
    show_phone: false,
    sort_order: 4
  },
  {
    id: 'teacher-5',
    name_bn: 'তাহমিনা আক্তার',
    name_en: 'Tahmina Akhter',
    photo_url: '/demo/avatar-placeholder.svg',
    designation: 'সহকারী শিক্ষক',
    department: 'মানবিক বিভাগ',
    subject: 'বাংলা সাহিত্য',
    phone: '01715-678901',
    email: 'tahmina@namunahighschool.edu.bd',
    is_leader: false,
    show_phone: true,
    sort_order: 5
  },
  {
    id: 'teacher-6',
    name_bn: 'মোঃ মফিজুল ইসলাম',
    name_en: 'Md. Mofizul Islam',
    photo_url: '/demo/avatar-placeholder.svg',
    designation: 'সহকারী শিক্ষক (আইসিটি)',
    department: 'আইসিটি ও কম্পিউটার',
    subject: 'তথ্য ও যোগাযোগ প্রযুক্তি',
    phone: '01716-789012',
    email: 'ict@namunahighschool.edu.bd',
    is_leader: false,
    show_phone: true,
    sort_order: 6
  }
];

export const DEMO_SLIDERS: Slider[] = [
  {
    id: 'slider-1',
    title_bn: 'গুণগত শিক্ষাই আমাদের অঙ্গীকার - সুশৃঙ্খল পাঠদান ও মেধার বিকাশ',
    title_en: 'Quality Education is Our Commitment',
    image_url: '/demo/slider-1.svg',
    link: '#notices',
    sort_order: 1,
    active: true
  },
  {
    id: 'slider-2',
    title_bn: 'ডিজিটাল স্মার্ট ক্যাম্পাস, আধুনিক বিজ্ঞানাগার ও সমৃদ্ধ গ্রন্থাগার',
    title_en: 'Smart Digital Campus & Science Lab',
    image_url: '/demo/slider-2.svg',
    link: '#about',
    sort_order: 2,
    active: true
  }
];

export const DEMO_SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'sg-admission',
    title_bn: 'ভর্তি সেবা ও তথ্যাবলি',
    title_en: 'Admission Services',
    icon: 'GraduationCap',
    items: [
      { label_bn: 'অনলাইন ভর্তি আবেদন ফরম', label_en: 'Online Admission Form', url: '/admission' },
      { label_bn: 'ভর্তি আবেদনের অবস্থা অনুসন্ধান', label_en: 'Track Admission Status', url: '/admission/status' },
      { label_bn: 'ভর্তি নির্দেশিকা ও যোগ্যতা', label_en: 'Admission Guideline', url: '/notices' },
      { label_bn: 'ফি প্রদান সংক্রান্ত তথ্য', label_en: 'Fee Payment Info', url: '/page/fee-info' }
    ]
  },
  {
    id: 'sg-student',
    title_bn: 'শিক্ষার্থী ও একাডেমিক সেবা',
    title_en: 'Student Services',
    icon: 'BookOpen',
    items: [
      { label_bn: 'ক্লাস ও পরীক্ষার রুটিন', label_en: 'Class Routine', url: '/downloads' },
      { label_bn: 'অনলাইন সিলেবাস ও পাঠপরিকল্পনা', label_en: 'Syllabus', url: '/downloads' },
      { label_bn: 'শিক্ষক-কর্মচারী তথ্য পরিচিতি', label_en: 'Faculty Members', url: '/teachers' },
      { label_bn: 'ডিজিটাল লাইব্রেরি কর্নার', label_en: 'Digital Library', url: '/page/e-library' }
    ]
  },
  {
    id: 'sg-exam',
    title_bn: 'পরীক্ষা ও ফলাফল',
    title_en: 'Exam & Results',
    icon: 'Award',
    items: [
      { label_bn: 'অফিসিয়াল বোর্ড রেজাল্ট পোর্টাল', label_en: 'Board Results', url: '/results' },
      { label_bn: 'অভ্যন্তরীণ মূল্যায়ন ফলাফল', label_en: 'Internal Assessment', url: '/results' },
      { label_bn: 'প্রবেশপত্র ও পরীক্ষার নিয়মাবলী', label_en: 'Admit Card & Rules', url: '/notices' },
      { label_bn: 'বৃত্তি ও মেধা তালিকা', label_en: 'Scholarship List', url: '/notices' }
    ]
  },
  {
    id: 'sg-guardian',
    title_bn: 'অভিভাবক তথ্য ও যোগাযোগ',
    title_en: 'Parent Portal',
    icon: 'Users',
    items: [
      { label_bn: 'অভিভাবক মতামত ও অভিযোগ', label_en: 'Feedback & Contact', url: '/contact' },
      { label_bn: 'জরুরি টেলিফোন নম্বরসমূহ', label_en: 'Emergency Numbers', url: '#emergency' },
      { label_bn: 'বিদ্যালয় পরিচালনা কমিটি (SMC)', label_en: 'Managing Committee', url: '/page/smc' },
      { label_bn: 'ডাউনলোড ফরম ও আবেদনপত্র', label_en: 'Download Forms', url: '/downloads' }
    ]
  }
];

export const DEMO_EMERGENCY_NUMBERS: EmergencyNumber[] = [
  { id: 'em-1', label_bn: 'প্রতিষ্ঠান প্রধান / অফিস', label_en: 'Institution Office', number: '০১৭০১-০০০০০০', tone: 'brand' },
  { id: 'em-2', label_bn: 'জাতীয় জরুরি সেবা (পুলিশ, অ্যাম্বুলেন্স)', label_en: 'National Emergency Service', number: '৯৯৯', tone: 'danger' },
  { id: 'em-3', label_bn: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স', label_en: 'Fire Service', number: '১০২', tone: 'danger' },
  { id: 'em-4', label_bn: 'নিকটস্থ মডেল থানা', label_en: 'Nearest Police Station', number: '০১৭৬৯-১০০০১০', tone: 'brand' },
  { id: 'em-5', label_bn: 'সদর উপজেলা স্বাস্থ্য কমপ্লেক্স', label_en: 'Upazila Health Complex', number: '০১৭৩০-২০০২০০', tone: 'brand' },
  { id: 'em-6', label_bn: 'নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন', label_en: 'Women & Child Helpline', number: '১০৯', tone: 'danger' }
];

export const DEMO_PROMOS: PromoItem[] = [
  {
    id: 'pr-1',
    title_bn: 'এসএসসি পরীক্ষায় শতভাগ পাস ও জিপিএ ৫ এ রেকর্ড সাফল্য',
    title_en: '100% Pass Rate in SSC Examination',
    text_bn: 'বিগত শিক্ষাবর্ষের মাধ্যমিক স্কুল সার্টিফিকেট পরীক্ষায় আমাদের বিদ্যালয় থেকে ৩৪০ জন অংশগ্রহণ করে শতভাগ কৃতকার্য হয় এবং ১৮৪ জন জিপিএ ৫.০০ অর্জন করেছে।',
    text_en: 'Our students achieved outstanding results with 100% pass rate in the last SSC examination.',
    image_url: '/demo/gallery-3.svg',
    button_label_bn: 'ফলাফল বিস্তারিত দেখুন',
    button_label_en: 'View Details',
    button_url: '/results'
  },
  {
    id: 'pr-2',
    title_bn: 'আন্তঃজেলা বিতর্ক ও বিজ্ঞান অলিম্পিয়াড চ্যাম্পিয়নশিপ',
    title_en: 'Inter-District Debate & Science Olympiad Champion',
    text_bn: 'রাজশাহী বিভাগীয় বিতর্ক উৎসবে চ্যাম্পিয়ন হয়ে আমাদের তারুণ্যের বিতর্ক দল জাতীয় পর্বের জন্য মনোনীত হয়েছে।',
    text_en: 'Our debate team became champion in the regional tournament and qualified for the national championship.',
    image_url: '/demo/gallery-4.svg',
    button_label_bn: 'সংবাদ পড়ুন',
    button_label_en: 'Read News',
    button_url: '/news'
  }
];

export const DEMO_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    type: 'photo',
    url: '/demo/gallery-1.svg',
    caption_bn: 'বিদ্যালয়ের দৃষ্টিনন্দন ত্রিতল মূল একাডেমিক ভবন',
    caption_en: 'Main Academic Building',
    alt_text: 'বিদ্যালয়ের প্রধান একাডেমিক ভবনের সম্মুখভাগ',
    date: '২০২৬-০৮-১৫'
  },
  {
    id: 'gal-2',
    type: 'photo',
    url: '/demo/gallery-2.svg',
    caption_bn: 'আধুনিক কম্পিউটার ল্যাবে শিক্ষার্থীদের প্র্যাকটিক্যাল ক্লাস',
    caption_en: 'Computer Lab Practical Class',
    alt_text: 'কম্পিউটার ল্যাবে কর্মরত শিক্ষার্থীদল',
    date: '২০২৬-০৯-১০'
  },
  {
    id: 'gal-3',
    type: 'photo',
    url: '/demo/gallery-3.svg',
    caption_bn: 'বার্ষিক ক্রীড়া প্রতিযোগিতা ও পুরষ্কার বিতরণী অনুষ্ঠান',
    caption_en: 'Annual Sports Day & Prize Ceremony',
    alt_text: 'বার্ষিক ক্রীড়া প্রতিযোগিতা ও পুরষ্কার বিতরণ',
    date: '২০২৬-০২-২০'
  },
  {
    id: 'gal-4',
    type: 'photo',
    url: '/demo/gallery-4.svg',
    caption_bn: 'বসন্তবরণ ও সাংস্কৃতিক বিতর্ক প্রতিযোগিতা',
    caption_en: 'Cultural Festival & Debate Contest',
    alt_text: 'সাংস্কৃতিক মঞ্চে দলগত পরিবেশনা',
    date: '২০২৬-০৩-১৫'
  },
  {
    id: 'gal-5',
    type: 'video',
    url: '/demo/gallery-1.svg',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    video_provider: 'youtube',
    caption_bn: 'বিদ্যালয়ের ইতিহাস ও ঐতিহ্য নিয়ে প্রামাণ্যচিত্র',
    caption_en: 'Documentary on the Heritage of the School',
    alt_text: 'ঐতিহ্যবাহী বিদ্যালয় ক্যাম্পাস প্রামাণ্যচিত্র',
    date: '২০২৬-০১-১০'
  },
  {
    id: 'gal-6',
    type: 'video',
    url: '/demo/gallery-2.svg',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    video_provider: 'youtube',
    caption_bn: 'ডিজিটাল ক্লাস কার্যপদ্ধতি ও স্মার্ট ক্লাসরুম উপস্থাপনা',
    caption_en: 'Digital Classroom Showcase',
    alt_text: 'ডিজিটাল ক্লাসরুম উপস্থাপনা ভিডিও',
    date: '২০২৬-০৪-১২'
  }
];

export const DEMO_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    title_bn: '৬ষ্ঠ থেকে ১০ম শ্রেণির ২০২৬ শিক্ষাবর্ষের পূর্ণাঙ্গ সিলেবাস',
    title_en: 'Complete Syllabus for Class 6 to 10 (2026)',
    category: 'syllabus',
    file_url: '#',
    file_name: 'Academic_Syllabus_2026.pdf',
    file_size: '2.4 MB',
    public: true,
    download_count: 348,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 500).toISOString()
  },
  {
    id: 'doc-2',
    title_bn: 'বার্ষিক পরীক্ষা ২০২৬ এর সময়সূচি ও আসন বিন্যাস',
    title_en: 'Annual Examination Schedule & Seating Plan',
    category: 'routine',
    file_url: '#',
    file_name: 'Exam_Schedule_2026.pdf',
    file_size: '1.1 MB',
    public: true,
    download_count: 512,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString()
  },
  {
    id: 'doc-3',
    title_bn: 'অনলাইন ভর্তি আবেদনের নির্দেশিকা ও অফলাইন ফরম',
    title_en: 'Admission Guidelines & Offline Application Form',
    category: 'forms',
    file_url: '#',
    file_name: 'Admission_Form_Offline.pdf',
    file_size: '850 KB',
    public: true,
    download_count: 220,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 100).toISOString()
  },
  {
    id: 'doc-4',
    title_bn: 'ছাড়পত্র (Transfer Certificate - TC) ও প্রত্যয়ন পত্রের আবেদন ফরম',
    title_en: 'Application Form for TC & Testimonial',
    category: 'forms',
    file_url: '#',
    file_name: 'TC_Application_Form.pdf',
    file_size: '640 KB',
    public: true,
    download_count: 145,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 800).toISOString()
  }
];

export const DEMO_ADMISSIONS: AdmissionApplication[] = [
  {
    id: 'adm-1',
    application_id: 'APP-2026-000101',
    student_name: 'তানভীর আহমেদ',
    father_name: 'মোঃ কামরুল হাসান',
    mother_name: 'মোছাঃ রোকেয়া বেগম',
    guardian_mobile: '01712345678',
    dob: '2014-04-12',
    target_class: '৬ষ্ঠ শ্রেণি',
    prev_school: 'নওগাঁ আদর্শ সরকারি প্রাথমিক বিদ্যালয়',
    present_address: 'চকদেব পাড়া, সদর, নওগাঁ',
    photo_url: '/demo/avatar-placeholder.svg',
    status: 'accepted',
    notes: 'মেধাতালিকায় স্থান পেয়েছে। নির্ধারিত ফি প্রদান সাপেক্ষে ভর্তি নিশ্চিত।',
    submitted_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString()
  },
  {
    id: 'adm-2',
    application_id: 'APP-2026-000102',
    student_name: 'সুমাইয়া আক্তার',
    father_name: 'মোঃ আব্দুল কুদ্দুস',
    mother_name: 'মোছাঃ জাহানারা খাতুন',
    guardian_mobile: '01812345678',
    dob: '2011-08-25',
    target_class: '৯ম শ্রেণি (বিজ্ঞান)',
    prev_school: 'সান্তাহার পাইলট উচ্চ বিদ্যালয়',
    present_address: 'রেলওয়ে কলোনি, সান্তাহার',
    photo_url: '/demo/avatar-placeholder.svg',
    status: 'pending',
    notes: '',
    submitted_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
  }
];

export const DEMO_MEMBERS: Member[] = [
  {
    email: 'headmaster@namunahighschool.edu.bd',
    name: 'মোহাম্মদ রফিকুল ইসলাম (প্রধান শিক্ষক)',
    role: 'principal',
    active: true,
    created_at: '2026-01-01'
  },
  {
    email: 'tayebkjl@gmail.com', // Active user email from system prompt
    name: 'সিস্টেম অ্যাডমিনিস্ট্রেটর (প্রিন্সিপাল প্রতিনিধি)',
    role: 'principal',
    active: true,
    created_at: '2026-01-01'
  },
  {
    email: 'editor@namunahighschool.edu.bd',
    name: 'ফারহানা চৌধুরী (সহকারী প্রধান শিক্ষক)',
    role: 'editor',
    active: true,
    created_at: '2026-01-01'
  },
  {
    email: 'admission@namunahighschool.edu.bd',
    name: 'মোঃ মফিজুল ইসলাম (আইসিটি ইনচার্জ)',
    role: 'admission',
    active: true,
    created_at: '2026-01-01'
  }
];

export const DEMO_CUSTOM_PAGES: CustomPage[] = [
  {
    id: 'page-fee-info',
    slug: 'fee-info',
    title_bn: 'বেতন ও ফি প্রদান সংক্রান্ত নির্দেশিকা',
    title_en: 'Fee & Payment Guidelines',
    body: '<h1>মাসিক বেতন ও ফি পরিশোধের নিয়মাবলী</h1><p>অত্র বিদ্যালয়ের সকল শিক্ষার্থীর মাসিক বেতন প্রতি মাসের ১০ তারিখের মধ্যে অনলাইন বা নির্ধারিত ব্যাংক বুথে জমা দিতে হবে। বিকাশ ও নগদ গেটওয়ের মাধ্যমে সরাসরি ট্রানজেকশন ফি প্রদান করা যাবে।</p><h2>ফি সংক্রান্ত কোনো সহায়তার জন্য:</h2><p>অফিস চলাকালীন সময়ে হিসাব শাখায় যোগাযোগ করুন।</p>',
    published: true,
    show_in_menu: false
  },
  {
    id: 'page-smc',
    slug: 'smc',
    title_bn: 'বিদ্যালয় পরিচালনা কমিটি (SMC)',
    title_en: 'School Managing Committee (SMC)',
    body: '<h1>বিদ্যালয় পরিচালনা পরিষদ</h1><p>মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ডের প্রবিধান অনুযায়ী গঠিত পরিচালনা পরিষদ বিদ্যালয়ের শিক্ষা কার্যক্রম, অবকাঠামোগত উন্নয়ন ও শৃঙ্খলা রক্ষায় সক্রিয় অবদান রাখছে।</p>',
    published: true,
    show_in_menu: true
  }
];

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  { id: 'm-home', title_bn: 'হোম', title_en: 'Home', url: '', is_custom: false, enabled: true, order: 1 },
  { id: 'm-about', title_bn: 'আমাদের সম্পর্কে', title_en: 'About Us', url: 'about', is_custom: false, enabled: true, order: 2 },
  { id: 'm-academic', title_bn: 'একাডেমিক', title_en: 'Academic', url: 'page/smc', is_custom: false, enabled: true, order: 3 },
  { id: 'm-admission', title_bn: 'ভর্তি', title_en: 'Admission', url: 'admission', is_custom: false, enabled: true, order: 4 },
  { id: 'm-results', title_bn: 'ফলাফল', title_en: 'Results', url: 'results', is_custom: false, enabled: true, order: 5 },
  { id: 'm-teachers', title_bn: 'শিক্ষক-কর্মচারী', title_en: 'Teachers', url: 'teachers', is_custom: false, enabled: true, order: 6 },
  { id: 'm-gallery', title_bn: 'গ্যালারি', title_en: 'Gallery', url: 'gallery', is_custom: false, enabled: true, order: 7 },
  { id: 'm-downloads', title_bn: 'ডাউনলোড', title_en: 'Downloads', url: 'downloads', is_custom: false, enabled: true, order: 8 },
  { id: 'm-notices', title_bn: 'নোটিশ', title_en: 'Notices', url: 'notices', is_custom: false, enabled: true, order: 9 },
  { id: 'm-contact', title_bn: 'যোগাযোগ', title_en: 'Contact', url: 'contact', is_custom: false, enabled: true, order: 10 }
];
