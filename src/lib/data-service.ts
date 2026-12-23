import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  runTransaction
} from 'firebase/firestore';
import { db, auth, isFirebaseConfigured, handleFirestoreError, OperationType } from './firebase';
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
  ContactMessage,
  Member,
  CustomPage,
  MenuItem,
  AuditLog,
  DomainMapping,
  PlatformConfig
} from '../types';
import {
  DEMO_INSTITUTIONS,
  DEMO_NOTICES,
  DEMO_NEWS,
  DEMO_TEACHERS,
  DEMO_SLIDERS,
  DEMO_SERVICE_GROUPS,
  DEMO_EMERGENCY_NUMBERS,
  DEMO_PROMOS,
  DEMO_GALLERY,
  DEMO_DOCUMENTS,
  DEMO_ADMISSIONS,
  DEMO_MEMBERS,
  DEMO_CUSTOM_PAGES,
  DEFAULT_MENU_ITEMS,
  DEMO_HOME_SECTIONS
} from '../data/demo-data';
import {
  getLocalInstitutions,
  saveLocalInstitutions,
  isUnseededDemoInstitution,
  clearUnseededDemoInstitution,
  normalizeHost,
  normalizeSubdomain
} from './tenant';

// Local storage key builder for institution subcollections in demo mode
function getStorageKey(institutionId: string, subcollection: string): string {
  return `shikkha_${institutionId}_${subcollection}`;
}

function getLocalData<T>(institutionId: string, subcollection: string, defaultData: T[]): T[] {
  try {
    const raw = localStorage.getItem(getStorageKey(institutionId, subcollection));
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn(`Failed to read local ${subcollection}`, e);
  }
  return defaultData;
}

function saveLocalData<T>(institutionId: string, subcollection: string, data: T[]): void {
  try {
    localStorage.setItem(getStorageKey(institutionId, subcollection), JSON.stringify(data));
  } catch (e) {
    console.warn(`Failed to save local ${subcollection}`, e);
  }
}

// Firestore rejects objects containing `undefined` field values.
// Strip undefined keys (recursively for plain objects) while preserving FieldValue, null, booleans, numbers, and empty strings.
function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) continue;
    if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.getPrototypeOf(value) === Object.prototype
    ) {
      result[key] = stripUndefined(value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

// Write Audit Log
export async function writeAuditLog(
  institutionId: string,
  action: 'create' | 'update' | 'delete',
  collName: string,
  docId: string,
  details?: string
): Promise<void> {
  const user = auth?.currentUser;
  const logEntry: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    uid: user?.uid || 'demo-principal-uid',
    email: user?.email || 'principal@namunahighschool.edu.bd',
    action,
    collection: collName,
    docId,
    details,
    timestamp: new Date().toISOString()
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/auditLogs`;
    try {
      await setDoc(doc(db, path, logEntry.id), stripUndefined({
        ...logEntry,
        timestamp: serverTimestamp()
      }));
    } catch (err) {
      console.warn('Failed to write audit log to Firestore:', err);
    }
  } else {
    const existing = getLocalData<AuditLog>(institutionId, 'auditLogs', []);
    saveLocalData<AuditLog>(institutionId, 'auditLogs', [logEntry, ...existing]);
  }
}

export async function getAuditLogs(institutionId: string): Promise<AuditLog[]> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/auditLogs`;
    try {
      const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as AuditLog));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<AuditLog>(institutionId, 'auditLogs', [
    {
      id: 'log-seed-1',
      uid: 'demo-user',
      email: 'principal@namunahighschool.edu.bd',
      action: 'update',
      collection: 'settings',
      docId: institutionId,
      details: 'প্রতিষ্ঠান সেটিংস ও থিম আপডেট করা হয়েছে',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
    },
    {
      id: 'log-seed-2',
      uid: 'demo-user',
      email: 'principal@namunahighschool.edu.bd',
      action: 'create',
      collection: 'notices',
      docId: 'notice-1',
      details: 'নতুন ভর্তি বিজ্ঞপ্তি প্রকাশ করা হয়েছে',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
    }
  ]);
}

// --- Home Sections ---
export async function getHomeSections(institutionId: string): Promise<HomeSection[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/homeSections`;
    try {
      const q = query(collection(db, path), orderBy('order', 'asc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as HomeSection));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<HomeSection>(institutionId, 'homeSections', DEMO_HOME_SECTIONS).sort((a, b) => a.order - b.order);
}

export async function updateHomeSections(institutionId: string, sections: HomeSection[]): Promise<void> {
  if (isFirebaseConfigured && db) {
    for (const sec of sections) {
      const path = `institutions/${institutionId}/homeSections/${sec.id}`;
      try {
        await setDoc(doc(db, 'institutions', institutionId, 'homeSections', sec.id), sec, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  }
  saveLocalData(institutionId, 'homeSections', sections);
  await writeAuditLog(institutionId, 'update', 'homeSections', 'all', 'হোম পেজের সেকশন ক্রম এবং দৃশ্যমানতা পরিবর্তন করা হয়েছে');
}

// --- Notices ---
export async function getNotices(
  institutionId: string,
  category?: string,
  publishedOnly = true
): Promise<Notice[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/notices`;
    try {
      const q = publishedOnly
        ? query(collection(db, path), where('published', '==', true), limit(100))
        : query(collection(db, path), limit(100));
      const snap = await getDocs(q);
      let items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Notice));
      if (category && category !== 'all') {
        items = items.filter(n => n.category === category);
      }
      return items.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        const tA = a.publishedAt?.toDate ? a.publishedAt.toDate().getTime() : new Date(a.publishedAt).getTime();
        const tB = b.publishedAt?.toDate ? b.publishedAt.toDate().getTime() : new Date(b.publishedAt).getTime();
        return (tB || 0) - (tA || 0);
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }

  let notices = getLocalData<Notice>(institutionId, 'notices', DEMO_NOTICES);
  if (publishedOnly) {
    notices = notices.filter(n => n.published);
  }
  if (category && category !== 'all') {
    notices = notices.filter(n => n.category === category);
  }
  // Sort pinned first, then date desc
  return notices.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
}

export async function saveNotice(institutionId: string, notice: Partial<Notice>): Promise<Notice> {
  const isNew = !notice.id;
  const id = notice.id || `notice-${Date.now()}`;
  const now = new Date().toISOString();

  const fullNotice: Notice = {
    id,
    title_bn: notice.title_bn || '',
    title_en: notice.title_en || '',
    body: notice.body || '',
    category: notice.category || 'notices',
    attachment_url: notice.attachment_url || '',
    attachment_name: notice.attachment_name || '',
    pinned: Boolean(notice.pinned),
    published: notice.published !== false,
    publishedAt: notice.publishedAt || now,
    created_at: notice.created_at || now
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/notices/${id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'notices', id), {
        ...fullNotice,
        updated_at: serverTimestamp(),
        created_at: isNew ? serverTimestamp() : fullNotice.created_at
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = getLocalData<Notice>(institutionId, 'notices', DEMO_NOTICES);
  const updated = isNew
    ? [fullNotice, ...existing]
    : existing.map(n => n.id === id ? fullNotice : n);
  saveLocalData(institutionId, 'notices', updated);

  await writeAuditLog(institutionId, isNew ? 'create' : 'update', 'notices', id, `নোটিশ: ${fullNotice.title_bn}`);
  return fullNotice;
}

export async function deleteNotice(institutionId: string, noticeId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/notices/${noticeId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'notices', noticeId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<Notice>(institutionId, 'notices', DEMO_NOTICES);
  saveLocalData(institutionId, 'notices', existing.filter(n => n.id !== noticeId));
  await writeAuditLog(institutionId, 'delete', 'notices', noticeId, 'নোটিশ মুছে ফেলা হয়েছে');
}

// --- News ---
export async function getNews(institutionId: string, publishedOnly = true): Promise<NewsItem[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/news`;
    try {
      const q = publishedOnly
        ? query(collection(db, path), where('published', '==', true), limit(50))
        : query(collection(db, path), limit(100));
      const snap = await getDocs(q);
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as NewsItem));
      return items.sort((a, b) => {
        const tA = a.publishedAt?.toDate ? a.publishedAt.toDate().getTime() : new Date(a.publishedAt).getTime();
        const tB = b.publishedAt?.toDate ? b.publishedAt.toDate().getTime() : new Date(b.publishedAt).getTime();
        return (tB || 0) - (tA || 0);
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  let news = getLocalData<NewsItem>(institutionId, 'news', DEMO_NEWS);
  if (publishedOnly) {
    news = news.filter(n => n.published);
  }
  return news.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export async function saveNews(institutionId: string, item: Partial<NewsItem>): Promise<NewsItem> {
  const isNew = !item.id;
  const id = item.id || `news-${Date.now()}`;
  const now = new Date().toISOString();

  const fullItem: NewsItem = {
    id,
    title_bn: item.title_bn || '',
    title_en: item.title_en || '',
    cover_image: item.cover_image || '/demo/gallery-1.svg',
    body: item.body || '',
    excerpt: item.excerpt || '',
    published: item.published !== false,
    publishedAt: item.publishedAt || now
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/news/${id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'news', id), fullItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = getLocalData<NewsItem>(institutionId, 'news', DEMO_NEWS);
  const updated = isNew ? [fullItem, ...existing] : existing.map(n => n.id === id ? fullItem : n);
  saveLocalData(institutionId, 'news', updated);
  await writeAuditLog(institutionId, isNew ? 'create' : 'update', 'news', id, `সংবাদ: ${fullItem.title_bn}`);
  return fullItem;
}

export async function deleteNews(institutionId: string, newsId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/news/${newsId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'news', newsId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<NewsItem>(institutionId, 'news', DEMO_NEWS);
  saveLocalData(institutionId, 'news', existing.filter(n => n.id !== newsId));
  await writeAuditLog(institutionId, 'delete', 'news', newsId, 'সংবাদ মুছে ফেলা হয়েছে');
}

// --- Teachers ---
export async function getTeachers(institutionId: string): Promise<Teacher[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/teachers`;
    try {
      const q = query(collection(db, path), orderBy('sort_order', 'asc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as Teacher));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<Teacher>(institutionId, 'teachers', DEMO_TEACHERS).sort((a, b) => a.sort_order - b.sort_order);
}

export async function saveTeacher(institutionId: string, teacher: Partial<Teacher>): Promise<Teacher> {
  const isNew = !teacher.id;
  const id = teacher.id || `teacher-${Date.now()}`;
  const fullTeacher: Teacher = {
    id,
    name_bn: teacher.name_bn || '',
    name_en: teacher.name_en || '',
    photo_url: teacher.photo_url || '/demo/avatar-placeholder.svg',
    designation: teacher.designation || '',
    department: teacher.department || '',
    subject: teacher.subject || '',
    phone: teacher.phone || '',
    email: teacher.email || '',
    is_leader: Boolean(teacher.is_leader),
    show_phone: Boolean(teacher.show_phone),
    sort_order: teacher.sort_order || 99
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/teachers/${id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'teachers', id), fullTeacher);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = getLocalData<Teacher>(institutionId, 'teachers', DEMO_TEACHERS);
  const updated = isNew ? [...existing, fullTeacher] : existing.map(t => t.id === id ? fullTeacher : t);
  saveLocalData(institutionId, 'teachers', updated);
  await writeAuditLog(institutionId, isNew ? 'create' : 'update', 'teachers', id, `শিক্ষক প্রোফাইল: ${fullTeacher.name_bn}`);
  return fullTeacher;
}

export async function deleteTeacher(institutionId: string, teacherId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/teachers/${teacherId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'teachers', teacherId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<Teacher>(institutionId, 'teachers', DEMO_TEACHERS);
  saveLocalData(institutionId, 'teachers', existing.filter(t => t.id !== teacherId));
  await writeAuditLog(institutionId, 'delete', 'teachers', teacherId, 'শিক্ষক তথ্য মুছে ফেলা হয়েছে');
}

// --- Sliders ---
export async function getSliders(institutionId: string, activeOnly = true): Promise<Slider[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/sliders`;
    try {
      const q = activeOnly
        ? query(collection(db, path), where('active', '==', true))
        : query(collection(db, path));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const sliders = snap.docs.map(d => ({ id: d.id, ...d.data() } as Slider));
        return sliders.sort((a, b) => a.sort_order - b.sort_order);
      }
      return [];
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  let sliders = getLocalData<Slider>(institutionId, 'sliders', DEMO_SLIDERS);
  if (activeOnly) sliders = sliders.filter(s => s.active);
  return sliders.sort((a, b) => a.sort_order - b.sort_order);
}

export async function saveSlider(institutionId: string, slider: Partial<Slider>): Promise<Slider> {
  const isNew = !slider.id;
  const id = slider.id || `slider-${Date.now()}`;
  const fullSlider: Slider = {
    id,
    title_bn: slider.title_bn || '',
    title_en: slider.title_en || '',
    image_url: slider.image_url || '/demo/slider-1.svg',
    link: slider.link || '',
    sort_order: slider.sort_order || 1,
    active: slider.active !== false
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/sliders/${id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'sliders', id), fullSlider);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = getLocalData<Slider>(institutionId, 'sliders', DEMO_SLIDERS);
  const updated = isNew ? [...existing, fullSlider] : existing.map(s => s.id === id ? fullSlider : s);
  saveLocalData(institutionId, 'sliders', updated);
  await writeAuditLog(institutionId, isNew ? 'create' : 'update', 'sliders', id, `ব্যানার স্লাইডার: ${fullSlider.title_bn}`);
  return fullSlider;
}

export async function deleteSlider(institutionId: string, sliderId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/sliders/${sliderId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'sliders', sliderId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<Slider>(institutionId, 'sliders', DEMO_SLIDERS);
  saveLocalData(institutionId, 'sliders', existing.filter(s => s.id !== sliderId));
  await writeAuditLog(institutionId, 'delete', 'sliders', sliderId, 'ব্যানার স্লাইডার মুছে ফেলা হয়েছে');
}

// --- Service Groups & Emergency Numbers & Promos ---
export async function getServiceGroups(institutionId: string): Promise<ServiceGroup[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/serviceGroups`;
    try {
      const snap = await getDocs(collection(db, path));
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as ServiceGroup));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<ServiceGroup>(institutionId, 'serviceGroups', DEMO_SERVICE_GROUPS);
}

export async function saveServiceGroups(institutionId: string, groups: ServiceGroup[]): Promise<void> {
  if (isFirebaseConfigured && db) {
    for (const g of groups) {
      await setDoc(doc(db, 'institutions', institutionId, 'serviceGroups', g.id), g);
    }
  }
  saveLocalData(institutionId, 'serviceGroups', groups);
  await writeAuditLog(institutionId, 'update', 'serviceGroups', 'all', 'সেবা গ্রুপ ও লিংক হালনাগাদ করা হয়েছে');
}

export async function getEmergencyNumbers(institutionId: string): Promise<EmergencyNumber[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/emergencyNumbers`;
    try {
      const snap = await getDocs(collection(db, path));
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as EmergencyNumber));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<EmergencyNumber>(institutionId, 'emergencyNumbers', DEMO_EMERGENCY_NUMBERS);
}

export async function saveEmergencyNumbers(institutionId: string, numbers: EmergencyNumber[]): Promise<void> {
  if (isFirebaseConfigured && db) {
    for (const num of numbers) {
      await setDoc(doc(db, 'institutions', institutionId, 'emergencyNumbers', num.id), num);
    }
  }
  saveLocalData(institutionId, 'emergencyNumbers', numbers);
  await writeAuditLog(institutionId, 'update', 'emergencyNumbers', 'all', 'জরুরি নম্বর তালিকা হালনাগাদ করা হয়েছে');
}

export async function getPromos(institutionId: string): Promise<PromoItem[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/promos`;
    try {
      const snap = await getDocs(collection(db, path));
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as PromoItem));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<PromoItem>(institutionId, 'promos', DEMO_PROMOS);
}

export async function savePromos(institutionId: string, promos: PromoItem[]): Promise<void> {
  if (isFirebaseConfigured && db) {
    for (const p of promos) {
      await setDoc(doc(db, 'institutions', institutionId, 'promos', p.id), p);
    }
  }
  saveLocalData(institutionId, 'promos', promos);
  await writeAuditLog(institutionId, 'update', 'promos', 'all', 'প্রোমো ও অর্জন ব্যানার হালনাগাদ করা হয়েছে');
}

// --- Gallery ---
export async function getGallery(institutionId: string): Promise<GalleryItem[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/gallery`;
    try {
      const snap = await getDocs(collection(db, path));
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as GalleryItem));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<GalleryItem>(institutionId, 'gallery', DEMO_GALLERY);
}

export async function saveGalleryItem(institutionId: string, item: Partial<GalleryItem>): Promise<GalleryItem> {
  const isNew = !item.id;
  const id = item.id || `gal-${Date.now()}`;
  const fullItem: GalleryItem = {
    id,
    type: item.type || 'photo',
    url: item.url || '/demo/gallery-1.svg',
    video_url: item.video_url || '',
    video_provider: item.video_provider || 'youtube',
    caption_bn: item.caption_bn || '',
    caption_en: item.caption_en || '',
    alt_text: item.alt_text || item.caption_bn || 'গ্যালারি ছবি',
    date: item.date || new Date().toISOString().split('T')[0]
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/gallery/${id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'gallery', id), fullItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = getLocalData<GalleryItem>(institutionId, 'gallery', DEMO_GALLERY);
  const updated = isNew ? [fullItem, ...existing] : existing.map(g => g.id === id ? fullItem : g);
  saveLocalData(institutionId, 'gallery', updated);
  await writeAuditLog(institutionId, isNew ? 'create' : 'update', 'gallery', id, `গ্যালারি আইটেম: ${fullItem.caption_bn}`);
  return fullItem;
}

export async function deleteGalleryItem(institutionId: string, itemId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/gallery/${itemId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'gallery', itemId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<GalleryItem>(institutionId, 'gallery', DEMO_GALLERY);
  saveLocalData(institutionId, 'gallery', existing.filter(g => g.id !== itemId));
  await writeAuditLog(institutionId, 'delete', 'gallery', itemId, 'গ্যালারি আইটেম মুছে ফেলা হয়েছে');
}

// --- Documents / Downloads ---
export async function getDocuments(institutionId: string, publicOnly = true): Promise<DocumentItem[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/documents`;
    try {
      const q = publicOnly
        ? query(collection(db, path), where('public', '==', true))
        : query(collection(db, path));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as DocumentItem));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  let docs = getLocalData<DocumentItem>(institutionId, 'documents', DEMO_DOCUMENTS);
  if (publicOnly) docs = docs.filter(d => d.public);
  return docs;
}

export async function incrementDocumentDownload(institutionId: string, docId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/documents/${docId}`;
    try {
      const docRef = doc(db, 'institutions', institutionId, 'documents', docId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const count = (snap.data().download_count || 0) + 1;
        await updateDoc(docRef, { download_count: count });
      }
    } catch {
      // Non-blocking
    }
  }
  const existing = getLocalData<DocumentItem>(institutionId, 'documents', DEMO_DOCUMENTS);
  const updated = existing.map(d => d.id === docId ? { ...d, download_count: (d.download_count || 0) + 1 } : d);
  saveLocalData(institutionId, 'documents', updated);
}

export async function saveDocument(institutionId: string, docItem: Partial<DocumentItem>): Promise<DocumentItem> {
  const isNew = !docItem.id;
  const id = docItem.id || `doc-${Date.now()}`;
  const fullDoc: DocumentItem = {
    id,
    title_bn: docItem.title_bn || '',
    title_en: docItem.title_en || '',
    category: docItem.category || 'notices',
    file_url: docItem.file_url || '#',
    file_name: docItem.file_name || 'document.pdf',
    file_size: docItem.file_size || '1.0 MB',
    public: docItem.public !== false,
    download_count: docItem.download_count || 0,
    created_at: docItem.created_at || new Date().toISOString()
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/documents/${id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'documents', id), fullDoc);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = getLocalData<DocumentItem>(institutionId, 'documents', DEMO_DOCUMENTS);
  const updated = isNew ? [fullDoc, ...existing] : existing.map(d => d.id === id ? fullDoc : d);
  saveLocalData(institutionId, 'documents', updated);
  await writeAuditLog(institutionId, isNew ? 'create' : 'update', 'documents', id, `ডকুমেন্ট: ${fullDoc.title_bn}`);
  return fullDoc;
}

export async function deleteDocument(institutionId: string, docId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/documents/${docId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'documents', docId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<DocumentItem>(institutionId, 'documents', DEMO_DOCUMENTS);
  saveLocalData(institutionId, 'documents', existing.filter(d => d.id !== docId));
  await writeAuditLog(institutionId, 'delete', 'documents', docId, 'ডকুমেন্ট মুছে ফেলা হয়েছে');
}

// --- Admissions ---
export async function submitAdmissionApplication(
  institutionId: string,
  appData: Omit<AdmissionApplication, 'id' | 'application_id' | 'status' | 'submitted_at'>
): Promise<AdmissionApplication> {
  const currentYear = new Date().getFullYear();
  let nextSeq = 101;

  if (isFirebaseConfigured && db) {
    try {
      const counterRef = doc(db, 'institutions', institutionId, 'counters', 'admission');
      await runTransaction(db, async (txn) => {
        const counterDoc = await txn.get(counterRef);
        if (!counterDoc.exists()) {
          txn.set(counterRef, { current: 101 });
          nextSeq = 101;
        } else {
          nextSeq = (counterDoc.data().current || 100) + 1;
          txn.update(counterRef, { current: nextSeq });
        }
      });
    } catch (err) {
      console.warn('Transaction failed, falling back to local counter', err);
      nextSeq = Math.floor(100 + Math.random() * 900);
    }
  } else {
    const existing = getLocalData<AdmissionApplication>(institutionId, 'admissions', DEMO_ADMISSIONS);
    nextSeq = existing.length + 101;
  }

  const applicationId = `APP-${currentYear}-${String(nextSeq).padStart(6, '0')}`;
  const newApp: AdmissionApplication = {
    id: `adm-${Date.now()}`,
    application_id: applicationId,
    student_name: appData.student_name,
    father_name: appData.father_name,
    mother_name: appData.mother_name,
    guardian_mobile: appData.guardian_mobile,
    dob: appData.dob,
    target_class: appData.target_class,
    prev_school: appData.prev_school || '',
    present_address: appData.present_address,
    photo_url: appData.photo_url || '/demo/avatar-placeholder.svg',
    status: 'pending',
    notes: '',
    submitted_at: new Date().toISOString()
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/admissions/${newApp.id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'admissions', newApp.id), {
        ...newApp,
        submitted_at: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }

  const existing = getLocalData<AdmissionApplication>(institutionId, 'admissions', DEMO_ADMISSIONS);
  saveLocalData(institutionId, 'admissions', [newApp, ...existing]);
  return newApp;
}

/**
 * Public status inquiry by Application ID and Guardian Mobile ONLY
 * Never exposes other applicants' data!
 */
export async function trackAdmissionStatus(
  institutionId: string,
  applicationId: string,
  mobile: string
): Promise<AdmissionApplication | null> {
  const cleanAppId = applicationId.trim().toUpperCase();
  const cleanMobile = mobile.trim();

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/admissions`;
    try {
      const q = query(
        collection(db, path),
        where('application_id', '==', cleanAppId),
        where('guardian_mobile', '==', cleanMobile),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return { id: snap.docs[0].id, ...snap.docs[0].data() } as AdmissionApplication;
      }
      return null;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  const existing = getLocalData<AdmissionApplication>(institutionId, 'admissions', DEMO_ADMISSIONS);
  const found = existing.find(a =>
    a.application_id.toUpperCase() === cleanAppId &&
    a.guardian_mobile === cleanMobile
  );
  return found || null;
}

export async function getAdmissionsForAdmin(institutionId: string, statusFilter?: string): Promise<AdmissionApplication[]> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/admissions`;
    try {
      const q = statusFilter && statusFilter !== 'all'
        ? query(collection(db, path), where('status', '==', statusFilter), limit(200))
        : query(collection(db, path), limit(200));
      const snap = await getDocs(q);
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as AdmissionApplication));
      return items.sort((a, b) => {
        const tA = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : new Date(a.submitted_at).getTime();
        const tB = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : new Date(b.submitted_at).getTime();
        return (tB || 0) - (tA || 0);
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }

  let list = getLocalData<AdmissionApplication>(institutionId, 'admissions', DEMO_ADMISSIONS);
  if (statusFilter && statusFilter !== 'all') {
    list = list.filter(a => a.status === statusFilter);
  }
  return list.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
}

export async function updateAdmissionStatus(
  institutionId: string,
  admissionId: string,
  status: AdmissionApplication['status'],
  notes?: string
): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/admissions/${admissionId}`;
    try {
      await updateDoc(doc(db, 'institutions', institutionId, 'admissions', admissionId), {
        status,
        ...(notes !== undefined ? { notes } : {}),
        updated_at: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  const existing = getLocalData<AdmissionApplication>(institutionId, 'admissions', DEMO_ADMISSIONS);
  const updated = existing.map(a => a.id === admissionId ? { ...a, status, ...(notes !== undefined ? { notes } : {}) } : a);
  saveLocalData(institutionId, 'admissions', updated);
  await writeAuditLog(institutionId, 'update', 'admissions', admissionId, `ভর্তি আবেদনের অবস্থা পরিবর্তন: ${status}`);
}

// --- Contact Messages ---
export async function sendContactMessage(
  institutionId: string,
  message: { name: string; phone: string; email?: string; message: string }
): Promise<void> {
  const newMsg: ContactMessage = {
    id: `msg-${Date.now()}`,
    name: message.name,
    phone: message.phone,
    email: message.email,
    message: message.message,
    read: false,
    created_at: new Date().toISOString()
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/messages/${newMsg.id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'messages', newMsg.id), {
        ...newMsg,
        created_at: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }

  const existing = getLocalData<ContactMessage>(institutionId, 'messages', []);
  saveLocalData(institutionId, 'messages', [newMsg, ...existing]);
}

export async function getContactMessages(institutionId: string): Promise<ContactMessage[]> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/messages`;
    try {
      const q = query(collection(db, path), orderBy('created_at', 'desc'), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as ContactMessage));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<ContactMessage>(institutionId, 'messages', [
    {
      id: 'msg-seed-1',
      name: 'মোস্তাফিজুর রহমান',
      phone: '01712000000',
      email: 'mostafiz@gmail.com',
      message: 'আসসালামু আলাইকুম। ২০২৭ সালের নতুন ভর্তি ফরম অনলাইনে পূরণের সময় কোনো সমস্যা হলে কার সাথে যোগাযোগ করব?',
      read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
    }
  ]);
}

export async function markMessageRead(institutionId: string, messageId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/messages/${messageId}`;
    try {
      await updateDoc(doc(db, 'institutions', institutionId, 'messages', messageId), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }
  const existing = getLocalData<ContactMessage>(institutionId, 'messages', []);
  saveLocalData(institutionId, 'messages', existing.map(m => m.id === messageId ? { ...m, read: true } : m));
}

export async function deleteMessage(institutionId: string, messageId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/messages/${messageId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'messages', messageId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<ContactMessage>(institutionId, 'messages', []);
  saveLocalData(institutionId, 'messages', existing.filter(m => m.id !== messageId));
  await writeAuditLog(institutionId, 'delete', 'messages', messageId, 'ইনবক্স বার্তা মুছে ফেলা হয়েছে');
}

// --- Team Members ---
export async function getMembers(institutionId: string): Promise<Member[]> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/members`;
    try {
      const snap = await getDocs(collection(db, path));
      if (!snap.empty) {
        return snap.docs.map(d => ({ email: d.id, ...d.data() } as Member));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<Member>(institutionId, 'members', DEMO_MEMBERS);
}

export async function saveMember(institutionId: string, member: Member): Promise<void> {
  const emailKey = member.email.toLowerCase().trim();
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/members/${emailKey}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'members', emailKey), member);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }
  const existing = getLocalData<Member>(institutionId, 'members', DEMO_MEMBERS);
  const updated = existing.some(m => m.email.toLowerCase() === emailKey)
    ? existing.map(m => m.email.toLowerCase() === emailKey ? member : m)
    : [...existing, member];
  saveLocalData(institutionId, 'members', updated);
  await writeAuditLog(institutionId, 'update', 'members', emailKey, `টিম সদস্য: ${member.email} (${member.role})`);
}

export async function deleteMember(institutionId: string, email: string): Promise<void> {
  const emailKey = email.toLowerCase().trim();
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/members/${emailKey}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'members', emailKey));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<Member>(institutionId, 'members', DEMO_MEMBERS);
  saveLocalData(institutionId, 'members', existing.filter(m => m.email.toLowerCase() !== emailKey));
  await writeAuditLog(institutionId, 'delete', 'members', emailKey, `টিম সদস্য অপসারণ: ${emailKey}`);
}

// --- Custom Pages ---
export async function getCustomPages(institutionId: string, publishedOnly = true): Promise<CustomPage[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/pages`;
    try {
      const q = publishedOnly
        ? query(collection(db, path), where('published', '==', true))
        : query(collection(db, path));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as CustomPage));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  let pages = getLocalData<CustomPage>(institutionId, 'pages', DEMO_CUSTOM_PAGES);
  if (publishedOnly) pages = pages.filter(p => p.published);
  return pages;
}

export async function saveCustomPage(institutionId: string, page: Partial<CustomPage>): Promise<CustomPage> {
  const isNew = !page.id;
  const id = page.id || `page-${Date.now()}`;
  const fullPage: CustomPage = {
    id,
    slug: page.slug || `page-${Date.now()}`,
    title_bn: page.title_bn || '',
    title_en: page.title_en || '',
    body: page.body || '',
    published: page.published !== false,
    show_in_menu: Boolean(page.show_in_menu)
  };

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/pages/${id}`;
    try {
      await setDoc(doc(db, 'institutions', institutionId, 'pages', id), fullPage);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const existing = getLocalData<CustomPage>(institutionId, 'pages', DEMO_CUSTOM_PAGES);
  const updated = isNew ? [...existing, fullPage] : existing.map(p => p.id === id ? fullPage : p);
  saveLocalData(institutionId, 'pages', updated);
  await writeAuditLog(institutionId, isNew ? 'create' : 'update', 'pages', id, `কাস্টম পেজ: ${fullPage.title_bn}`);
  return fullPage;
}

export async function deleteCustomPage(institutionId: string, pageId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}/pages/${pageId}`;
    try {
      await deleteDoc(doc(db, 'institutions', institutionId, 'pages', pageId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const existing = getLocalData<CustomPage>(institutionId, 'pages', DEMO_CUSTOM_PAGES);
  saveLocalData(institutionId, 'pages', existing.filter(p => p.id !== pageId));
  await writeAuditLog(institutionId, 'delete', 'pages', pageId, 'কাস্টম পেজ মুছে ফেলা হয়েছে');
}

// --- Menus ---
export async function getMenuItems(institutionId: string): Promise<MenuItem[]> {
  if (isFirebaseConfigured && db && !isUnseededDemoInstitution(institutionId)) {
    const path = `institutions/${institutionId}/menus`;
    try {
      const q = query(collection(db, path), orderBy('order', 'asc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  return getLocalData<MenuItem>(institutionId, 'menus', DEFAULT_MENU_ITEMS).sort((a, b) => a.order - b.order);
}

export async function saveMenuItems(institutionId: string, items: MenuItem[]): Promise<void> {
  if (isFirebaseConfigured && db) {
    for (const m of items) {
      await setDoc(doc(db, 'institutions', institutionId, 'menus', m.id), m);
    }
  }
  saveLocalData(institutionId, 'menus', items);
  await writeAuditLog(institutionId, 'update', 'menus', 'all', 'প্রধান নেভিগেশন মেনু ক্রম হালনাগাদ করা হয়েছে');
}

// --- Institution Profile & Settings Update ---
export async function updateInstitutionSettings(
  institutionId: string,
  updates: Partial<Institution>
): Promise<Institution> {
  const cleanUpdates = stripUndefined(updates as Record<string, any>) as Partial<Institution>;

  if (isFirebaseConfigured && db) {
    const path = `institutions/${institutionId}`;
    try {
      await updateDoc(doc(db, 'institutions', institutionId), {
        ...cleanUpdates,
        updated_at: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  const all = getLocalInstitutions();
  let updatedInst: Institution | null = null;
  const newAll = all.map(inst => {
    if (inst.id === institutionId) {
      updatedInst = { ...inst, ...cleanUpdates };
      return updatedInst;
    }
    return inst;
  });
  saveLocalInstitutions(newAll);
  await writeAuditLog(institutionId, 'update', 'settings', institutionId, 'প্রতিষ্ঠান সেটিংস এবং প্রোফাইল তথ্য হালনাগাদ করা হয়েছে');
  return updatedInst || (cleanUpdates as Institution);
}

// --- Platform Super Admin operations ---
export async function getAllInstitutions(activeOnly = false): Promise<Institution[]> {
  if (isFirebaseConfigured && db) {
    const path = 'institutions';
    try {
      const q = activeOnly
        ? query(collection(db, path), where('status', '==', 'active'))
        : query(collection(db, path));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as Institution));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
  const local = getLocalInstitutions();
  return activeOnly ? local.filter(i => i.status === 'active') : local;
}

export async function createInstitution(
  instData: Omit<Institution, 'id'>,
  initialPrincipalEmail: string,
  initialPrincipalName = 'প্রতিষ্ঠান প্রধান (Principal)',
  extraAdmins: Array<{ email: string; name: string; role: Member['role'] }> = []
): Promise<Institution> {
  const id = `inst-${Date.now()}`;
  const cleanSlug = instData.slug.toLowerCase().trim();
  const primaryEmail = initialPrincipalEmail.toLowerCase().trim();

  const initialMembers: Member[] = [
    {
      email: primaryEmail,
      name: initialPrincipalName.trim() || 'প্রতিষ্ঠান প্রধান (Principal)',
      role: 'principal',
      active: true,
      created_at: new Date().toISOString()
    }
  ];

  const seenEmails = new Set<string>([primaryEmail]);
  for (const adm of extraAdmins) {
    const emailKey = adm.email.toLowerCase().trim();
    if (!emailKey || seenEmails.has(emailKey)) continue;
    seenEmails.add(emailKey);
    initialMembers.push({
      email: emailKey,
      name: adm.name.trim() || emailKey,
      role: adm.role,
      active: true,
      created_at: new Date().toISOString()
    });
  }

  const newInstitution: Institution = {
    ...instData,
    id,
    slug: cleanSlug,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  if (isFirebaseConfigured && db) {
    const firestoreDb = db;
    // Unique slug transaction check
    try {
      await runTransaction(firestoreDb, async (txn) => {
        const slugRef = doc(firestoreDb, 'slugs', cleanSlug);
        const slugSnap = await txn.get(slugRef);
        if (slugSnap.exists()) {
          throw new Error(`The slug '${cleanSlug}' is already taken.`);
        }
        txn.set(slugRef, { institutionId: id });
        txn.set(doc(firestoreDb, 'institutions', id), stripUndefined({
          ...newInstitution,
          created_at: serverTimestamp(),
          updated_at: serverTimestamp()
        }));
        for (const mem of initialMembers) {
          txn.set(doc(firestoreDb, 'institutions', id, 'members', mem.email), stripUndefined({
            ...mem,
            created_at: serverTimestamp()
          }));
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `institutions/${id}`);
    }
  }

  const all = getLocalInstitutions();
  if (all.some(i => i.slug.toLowerCase() === cleanSlug)) {
    throw new Error(`The slug '${cleanSlug}' is already in use.`);
  }

  saveLocalInstitutions([...all, newInstitution]);

  // Seed default home sections, menus, service groups, and admins for the new institution locally
  saveLocalData(id, 'homeSections', DEMO_HOME_SECTIONS);
  saveLocalData(id, 'menus', DEFAULT_MENU_ITEMS);
  saveLocalData(id, 'serviceGroups', DEMO_SERVICE_GROUPS);
  saveLocalData(id, 'emergencyNumbers', DEMO_EMERGENCY_NUMBERS);
  saveLocalData(id, 'members', initialMembers);

  return newInstitution;
}

/**
 * Seed the two demo institutions and platform super admin doc (tayebkjl@gmail.com) into live Firestore.
 */
export async function seedDemoDataToFirestore(): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const firestoreDb = db;

  // 1. Bootstrap platform_admins/tayebkjl@gmail.com
  await setDoc(doc(firestoreDb, 'platform_admins', 'tayebkjl@gmail.com'), {
    email: 'tayebkjl@gmail.com',
    role: 'super_admin',
    created_at: serverTimestamp()
  }, { merge: true });

  // 2. Seed both demo institutions and their subcollections
  for (const inst of DEMO_INSTITUTIONS) {
    await setDoc(doc(firestoreDb, 'slugs', inst.slug), {
      institutionId: inst.id
    }, { merge: true });

    await setDoc(doc(firestoreDb, 'institutions', inst.id), {
      ...inst,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    }, { merge: true });

    // Members (including tayebkjl@gmail.com as principal)
    for (const m of DEMO_MEMBERS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'members', m.email.toLowerCase()), m, { merge: true });
    }

    // Home sections
    for (const s of DEMO_HOME_SECTIONS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'homeSections', s.id), s, { merge: true });
    }

    // Menus
    for (const m of DEFAULT_MENU_ITEMS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'menus', m.id), m, { merge: true });
    }

    // Notices
    for (const n of DEMO_NOTICES) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'notices', n.id), n, { merge: true });
    }

    // News
    for (const nw of DEMO_NEWS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'news', nw.id), nw, { merge: true });
    }

    // Teachers
    for (const tch of DEMO_TEACHERS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'teachers', tch.id), tch, { merge: true });
    }

    // Sliders
    for (const sld of DEMO_SLIDERS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'sliders', sld.id), sld, { merge: true });
    }

    // Service groups
    for (const sg of DEMO_SERVICE_GROUPS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'serviceGroups', sg.id), sg, { merge: true });
    }

    // Emergency numbers
    for (const em of DEMO_EMERGENCY_NUMBERS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'emergencyNumbers', em.id), em, { merge: true });
    }

    // Promos
    for (const pr of DEMO_PROMOS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'promos', pr.id), pr, { merge: true });
    }

    // Gallery
    for (const g of DEMO_GALLERY) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'gallery', g.id), g, { merge: true });
    }

    // Documents
    for (const dItem of DEMO_DOCUMENTS) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'documents', dItem.id), dItem, { merge: true });
    }

    // Custom pages
    for (const p of DEMO_CUSTOM_PAGES) {
      await setDoc(doc(firestoreDb, 'institutions', inst.id, 'pages', p.id), p, { merge: true });
    }

    // Admission counter
    await setDoc(doc(firestoreDb, 'institutions', inst.id, 'counters', 'admission'), {
      current: 102
    }, { merge: true });
  }

  clearUnseededDemoInstitution();
}

// --- Platform Config & Domain / Subdomain Management ---

const PLATFORM_CONFIG_KEY = 'shikkhasetu_platform_config';

export function isSubdomainCapableBaseDomain(domain: string): boolean {
  const clean = normalizeHost(domain);
  if (!clean || clean === 'localhost' || clean === '127.0.0.1') return false;
  if (clean.endsWith('.vercel.app') || clean.endsWith('.run.app') || clean.endsWith('.netlify.app')) {
    return false;
  }
  return clean.includes('.');
}

export function getDefaultPlatformConfig(): PlatformConfig {
  const host = typeof window !== 'undefined' ? normalizeHost(window.location.hostname) : '';
  const defaultBase = isSubdomainCapableBaseDomain(host) ? host : 'shikkhasetu.bd';
  return {
    base_domain: defaultBase,
    cname_target: 'cname.vercel-dns.com',
    a_record_ip: '76.76.21.21'
  };
}

export async function getPlatformConfig(): Promise<PlatformConfig> {
  const fallback = getDefaultPlatformConfig();
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'platform_config', 'default'));
      if (snap.exists()) {
        const data = snap.data() as Partial<PlatformConfig>;
        return {
          base_domain: data.base_domain ? normalizeHost(data.base_domain) : fallback.base_domain,
          cname_target: data.cname_target || fallback.cname_target,
          a_record_ip: data.a_record_ip || fallback.a_record_ip
        };
      }
    } catch (err) {
      console.warn('Could not fetch platform_config:', err);
    }
  }
  try {
    const raw = localStorage.getItem(PLATFORM_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlatformConfig>;
      return {
        base_domain: parsed.base_domain ? normalizeHost(parsed.base_domain) : fallback.base_domain,
        cname_target: parsed.cname_target || fallback.cname_target,
        a_record_ip: parsed.a_record_ip || fallback.a_record_ip
      };
    }
  } catch {
    // Ignore localStorage parse errors
  }
  return fallback;
}

export async function savePlatformConfig(config: PlatformConfig): Promise<PlatformConfig> {
  const clean: PlatformConfig = {
    base_domain: normalizeHost(config.base_domain) || 'shikkhasetu.bd',
    cname_target: normalizeHost(config.cname_target) || 'cname.vercel-dns.com',
    a_record_ip: config.a_record_ip.trim() || '76.76.21.21'
  };

  if (isFirebaseConfigured && db) {
    const path = 'platform_config/default';
    try {
      await setDoc(doc(db, 'platform_config', 'default'), stripUndefined({
        ...clean,
        updated_at: serverTimestamp()
      }), { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  try {
    localStorage.setItem(PLATFORM_CONFIG_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
  return clean;
}

export interface SaveDomainInput {
  institutionId: string;
  slug: string;
  oldSubdomain?: string;
  oldCustomDomain?: string;
  subdomain: string;
  customDomain: string;
  status: 'pending' | 'active' | 'disabled';
  baseDomain: string;
}

export async function saveInstitutionDomains(input: SaveDomainInput): Promise<{
  subdomain: string;
  custom_domain: string;
  domain_status: 'pending' | 'active' | 'disabled';
}> {
  const cleanBase = normalizeHost(input.baseDomain) || 'shikkhasetu.bd';
  const cleanSub = normalizeSubdomain(input.subdomain || input.slug);
  const cleanCustom = input.customDomain ? normalizeHost(input.customDomain) : '';
  const oldSub = input.oldSubdomain ? normalizeSubdomain(input.oldSubdomain) : '';
  const oldCustom = input.oldCustomDomain ? normalizeHost(input.oldCustomDomain) : '';

  const newHosts: Array<{ host: string; type: 'subdomain' | 'custom' }> = [];
  if (cleanSub) {
    newHosts.push({ host: `${cleanSub}.${cleanBase}`, type: 'subdomain' });
  }
  if (cleanCustom) {
    newHosts.push({ host: cleanCustom, type: 'custom' });
    if (!cleanCustom.startsWith('www.')) {
      newHosts.push({ host: `www.${cleanCustom}`, type: 'custom' });
    }
  }

  const hostsToRemove = new Set<string>();
  if (oldSub && oldSub !== cleanSub) {
    hostsToRemove.add(`${oldSub}.${cleanBase}`);
  }
  if (oldCustom && oldCustom !== cleanCustom) {
    hostsToRemove.add(oldCustom);
    if (!oldCustom.startsWith('www.')) {
      hostsToRemove.add(`www.${oldCustom}`);
    }
  }
  // Ensure we never delete a host that is still in newHosts
  for (const h of newHosts) {
    hostsToRemove.delete(h.host);
  }

  // Local uniqueness check
  const allLocal = getLocalInstitutions();
  const conflictLocal = allLocal.find(inst => {
    if (inst.id === input.institutionId) return false;
    if (cleanCustom && inst.custom_domain && normalizeHost(inst.custom_domain) === cleanCustom) return true;
    if (cleanSub && inst.subdomain && normalizeSubdomain(inst.subdomain) === cleanSub) return true;
    return false;
  });
  if (conflictLocal) {
    throw new Error(`এই ডোমেইন বা সাবডোমেইনটি ইতিমধ্যে "${conflictLocal.name_bn}" প্রতিষ্ঠানে ব্যবহৃত হচ্ছে।`);
  }

  if (isFirebaseConfigured && db) {
    const firestoreDb = db;
    // Check uniqueness for all target hosts in Firestore first
    for (const item of newHosts) {
      const existingSnap = await getDoc(doc(firestoreDb, 'domains', item.host));
      if (existingSnap.exists()) {
        const data = existingSnap.data() as Partial<DomainMapping>;
        if (data.institutionId && data.institutionId !== input.institutionId) {
          throw new Error(`"${item.host}" ইতিমধ্যে অন্য একটি প্রতিষ্ঠানে সংযুক্ত রয়েছে।`);
        }
      }
    }

    // Write new mappings
    for (const item of newHosts) {
      const mapping: DomainMapping = {
        host: item.host,
        institutionId: input.institutionId,
        slug: input.slug,
        type: item.type,
        status: input.status
      };
      await setDoc(doc(firestoreDb, 'domains', item.host), stripUndefined({
        ...mapping,
        updated_at: serverTimestamp()
      }));
    }

    // Clean up old mappings that are no longer used
    for (const oldHost of hostsToRemove) {
      try {
        const snap = await getDoc(doc(firestoreDb, 'domains', oldHost));
        if (snap.exists() && snap.data().institutionId === input.institutionId) {
          await deleteDoc(doc(firestoreDb, 'domains', oldHost));
        }
      } catch (err) {
        console.warn('Could not delete old domain mapping:', oldHost, err);
      }
    }

    // Update institution document
    await updateDoc(doc(firestoreDb, 'institutions', input.institutionId), {
      subdomain: cleanSub,
      custom_domain: cleanCustom,
      domain_status: input.status,
      updated_at: serverTimestamp()
    });
  }

  const updatedAll = allLocal.map(inst =>
    inst.id === input.institutionId
      ? { ...inst, subdomain: cleanSub, custom_domain: cleanCustom, domain_status: input.status }
      : inst
  );
  saveLocalInstitutions(updatedAll);
  await writeAuditLog(
    input.institutionId,
    'update',
    'domains',
    cleanCustom || `${cleanSub}.${cleanBase}`,
    `ডোমেইন/সাবডোমেইন হালনাগাদ: ${cleanCustom || `${cleanSub}.${cleanBase}`}`
  );

  return {
    subdomain: cleanSub,
    custom_domain: cleanCustom,
    domain_status: input.status
  };
}

const RESERVED_SHORT_CODES = new Set(['admin', 'super', 'login', 'api', 'data', 'demo', 'assets', 'static']);

export async function saveInstitutionShortCode(
  institutionId: string,
  primarySlug: string,
  oldShortCode: string | undefined,
  rawShortCode: string
): Promise<string> {
  const cleanCode = normalizeSubdomain(rawShortCode);
  const cleanOld = oldShortCode ? normalizeSubdomain(oldShortCode) : '';
  const cleanPrimary = normalizeSubdomain(primarySlug);

  if (cleanCode && RESERVED_SHORT_CODES.has(cleanCode)) {
    throw new Error(`"${cleanCode}" সংরক্ষিত শব্দ, অন্য একটি শর্ট কোড ব্যবহার করুন (যেমন: 01, 02)।`);
  }

  // Check local conflicts
  const allLocal = getLocalInstitutions();
  if (cleanCode) {
    const conflict = allLocal.find(i =>
      i.id !== institutionId &&
      (normalizeSubdomain(i.slug) === cleanCode || (i.short_code && normalizeSubdomain(i.short_code) === cleanCode))
    );
    if (conflict) {
      throw new Error(`"/${cleanCode}" ইতিমধ্যে "${conflict.name_bn}" প্রতিষ্ঠানে ব্যবহৃত হচ্ছে।`);
    }
  }

  if (isFirebaseConfigured && db) {
    const firestoreDb = db;
    if (cleanCode && cleanCode !== cleanPrimary) {
      const existingSnap = await getDoc(doc(firestoreDb, 'slugs', cleanCode));
      if (existingSnap.exists() && existingSnap.data().institutionId !== institutionId) {
        throw new Error(`"/${cleanCode}" লিংকটি ইতিমধ্যে অন্য একটি প্রতিষ্ঠানে ব্যবহৃত হচ্ছে।`);
      }
      await setDoc(doc(firestoreDb, 'slugs', cleanCode), {
        institutionId,
        alias: true
      });
    }

    if (cleanOld && cleanOld !== cleanCode && cleanOld !== cleanPrimary) {
      try {
        const oldSnap = await getDoc(doc(firestoreDb, 'slugs', cleanOld));
        if (oldSnap.exists() && oldSnap.data().institutionId === institutionId) {
          await deleteDoc(doc(firestoreDb, 'slugs', cleanOld));
        }
      } catch (err) {
        console.warn('Could not remove old short code:', err);
      }
    }

    await updateDoc(doc(firestoreDb, 'institutions', institutionId), {
      short_code: cleanCode,
      updated_at: serverTimestamp()
    });
  }

  saveLocalInstitutions(
    allLocal.map(i => (i.id === institutionId ? { ...i, short_code: cleanCode } : i))
  );
  await writeAuditLog(
    institutionId,
    'update',
    'slugs',
    cleanCode || 'removed',
    cleanCode ? `সংক্ষিপ্ত পাথ লিংক নির্ধারণ: /${cleanCode}` : 'সংক্ষিপ্ত পাথ লিংক অপসারণ'
  );
  return cleanCode;
}



