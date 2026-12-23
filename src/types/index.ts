export type InstitutionType = 'school' | 'college' | 'madrasah' | 'technical' | 'primary';
export type InstitutionStatus = 'draft' | 'active' | 'suspended';
export type InstitutionPlan = 'basic' | 'standard' | 'premium';
export type MemberRole = 'principal' | 'editor' | 'teacher' | 'accountant' | 'admission';
export type NoticeCategory = 'notices' | 'admission' | 'exam' | 'results' | 'vacation' | 'general';
export type AdmissionStatus = 'pending' | 'reviewing' | 'accepted' | 'rejected' | 'waitlist';

export interface InstitutionModules {
  promo: boolean;
  gallery: boolean;
  admission: boolean;
  results: boolean;
  messages: boolean;
  customPages: boolean;
  services: boolean;
}

export interface InstitutionTheme {
  brand: string;
  accent: string;
  soft: string;
  danger: string;
}

export interface Institution {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  type: InstitutionType;
  eiin?: string;
  mpo_code?: string;
  board: string;
  division: string;
  district: string;
  upazila?: string;
  union?: string;
  address: string;
  phone: string;
  email: string;
  socials?: {
    facebook?: string;
    youtube?: string;
    twitter?: string;
    website?: string;
  };
  lat?: number;
  lng?: number;
  logo_url?: string;
  principal_name?: string;
  principal_designation?: string;
  principal_photo_url?: string;
  principal_message_bn?: string;
  principal_message_en?: string;
  established_year?: string;
  stats?: {
    students?: string;
    teachers?: string;
    pass_rate?: string;
    established?: string;
  };
  history_bn?: string;
  history_en?: string;
  mission_bn?: string;
  vision_bn?: string;
  status: InstitutionStatus;
  plan: InstitutionPlan;
  subdomain?: string;
  short_code?: string;
  custom_domain?: string;
  domain_status?: 'pending' | 'active' | 'disabled';
  theme: InstitutionTheme;
  digit_style: 'bn' | 'en';
  footer_disclaimer?: string;
  admission_open_date?: string;
  admission_close_date?: string;
  is_admission_open?: boolean;
  admission_eligibility_bn?: string;
  board_result_links?: Array<{ name: string; url: string }>;
  modules: InstitutionModules;
  created_at?: any;
  updated_at?: any;
}

export interface HomeSection {
  id: string;
  section_key: 'hero' | 'notice_board' | 'services' | 'promo' | 'emergency' | 'gallery' | 'news' | 'contact';
  title_bn: string;
  title_en: string;
  order: number;
  visible: boolean;
  config?: any;
}

export interface Notice {
  id: string;
  title_bn: string;
  title_en?: string;
  body: string;
  category: NoticeCategory;
  attachment_url?: string;
  attachment_name?: string;
  pinned: boolean;
  published: boolean;
  publishedAt: any;
  created_at?: any;
}

export interface NewsItem {
  id: string;
  title_bn: string;
  title_en?: string;
  cover_image?: string;
  body: string;
  excerpt: string;
  published: boolean;
  publishedAt: any;
}

export interface Teacher {
  id: string;
  name_bn: string;
  name_en?: string;
  photo_url?: string;
  designation: string;
  department: string;
  subject?: string;
  phone?: string;
  email?: string;
  is_leader: boolean;
  show_phone: boolean;
  sort_order: number;
}

export interface Slider {
  id: string;
  title_bn: string;
  title_en?: string;
  image_url: string;
  link?: string;
  sort_order: number;
  active: boolean;
}

export interface GalleryItem {
  id: string;
  type: 'photo' | 'video';
  album_id?: string;
  url: string;
  video_url?: string;
  video_provider?: 'youtube' | 'facebook' | 'link';
  caption_bn: string;
  caption_en?: string;
  alt_text: string;
  date: string;
}

export interface DocumentItem {
  id: string;
  title_bn: string;
  title_en?: string;
  category: 'syllabus' | 'routine' | 'forms' | 'notices';
  file_url: string;
  file_name: string;
  file_size?: string;
  public: boolean;
  download_count: number;
  created_at?: any;
}

export interface AdmissionApplication {
  id: string;
  application_id: string;
  student_name: string;
  father_name: string;
  mother_name: string;
  guardian_mobile: string;
  dob: string;
  target_class: string;
  prev_school?: string;
  present_address: string;
  photo_url?: string;
  status: AdmissionStatus;
  notes?: string;
  submitted_at: any;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  read: boolean;
  created_at: any;
}

export interface Member {
  email: string;
  name: string;
  role: MemberRole;
  active: boolean;
  created_at?: any;
}

export interface CustomPage {
  id: string;
  slug: string;
  title_bn: string;
  title_en?: string;
  body: string;
  published: boolean;
  show_in_menu: boolean;
}

export interface MenuItem {
  id: string;
  title_bn: string;
  title_en: string;
  url: string;
  is_custom: boolean;
  enabled: boolean;
  order: number;
}

export interface AuditLog {
  id: string;
  uid: string;
  email: string;
  action: 'create' | 'update' | 'delete';
  collection: string;
  docId: string;
  details?: string;
  timestamp: any;
}

export interface ServiceItem {
  label_bn: string;
  label_en: string;
  url: string;
}

export interface ServiceGroup {
  id: string;
  title_bn: string;
  title_en: string;
  icon: string;
  items: ServiceItem[];
}

export interface EmergencyNumber {
  id: string;
  label_bn: string;
  label_en: string;
  number: string;
  tone: 'danger' | 'brand';
}

export interface PromoItem {
  id: string;
  title_bn: string;
  title_en: string;
  text_bn: string;
  text_en: string;
  image_url: string;
  button_label_bn: string;
  button_label_en: string;
  button_url: string;
}

export interface PlatformAdmin {
  email: string;
  role: 'super_admin';
  created_at?: any;
}

export interface DomainMapping {
  host: string;
  institutionId: string;
  slug: string;
  type: 'subdomain' | 'custom';
  status: 'pending' | 'active' | 'disabled';
  updated_at?: any;
}

export interface PlatformConfig {
  base_domain: string;
  cname_target: string;
  a_record_ip: string;
  updated_at?: any;
}
