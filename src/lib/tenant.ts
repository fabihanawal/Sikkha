import { doc, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured, handleFirestoreError, OperationType } from './firebase';
import { Institution } from '../types';
import { DEMO_INSTITUTIONS } from '../data/demo-data';

const LOCAL_STORAGE_INSTITUTIONS_KEY = 'shikkhasetu_institutions';

// Tracks demo institution IDs that are not yet seeded in Firestore
const unseededDemoIds = new Set<string>();

export function isUnseededDemoInstitution(institutionId: string): boolean {
  return unseededDemoIds.has(institutionId);
}

export function clearUnseededDemoInstitution(institutionId?: string): void {
  if (institutionId) {
    unseededDemoIds.delete(institutionId);
  } else {
    unseededDemoIds.clear();
  }
}

// Read all institutions (with localStorage fallback for demo)
export function getLocalInstitutions(): Institution[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_INSTITUTIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to read local institutions', e);
  }
  return DEMO_INSTITUTIONS;
}

export function saveLocalInstitutions(institutions: Institution[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_INSTITUTIONS_KEY, JSON.stringify(institutions));
  } catch (e) {
    console.warn('Failed to save local institutions', e);
  }
}

/**
 * Host-to-institution lookup function that reads domains/{host}
 * so custom domains can be used seamlessly later.
 */
export async function lookupInstitutionByHost(host: string): Promise<string | null> {
  const cleanHost = host.toLowerCase().split(':')[0]; // remove port if present

  if (isFirebaseConfigured && db) {
    const path = `domains/${cleanHost}`;
    try {
      const snap = await getDoc(doc(db, 'domains', cleanHost));
      if (snap.exists()) {
        const data = snap.data();
        return data.institutionId || null;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  // Check demo mapping for localhost / preview subdomains
  const institutions = getLocalInstitutions();
  const matched = institutions.find(i => i.slug === cleanHost || cleanHost.includes(i.slug));
  return matched ? matched.id : null;
}

/**
 * Lookup institution ID by slug from collection `slugs/{slug}`
 */
export async function lookupInstitutionBySlug(slug: string): Promise<string | null> {
  const cleanSlug = slug.toLowerCase().trim();

  if (isFirebaseConfigured && db) {
    const path = `slugs/${cleanSlug}`;
    try {
      const snap = await getDoc(doc(db, 'slugs', cleanSlug));
      if (snap.exists()) {
        const data = snap.data();
        if (data.institutionId) {
          unseededDemoIds.delete(data.institutionId);
          return data.institutionId;
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  // Fallback to local demo registry
  const institutions = getLocalInstitutions();
  const found = institutions.find(i => i.slug.toLowerCase() === cleanSlug);
  if (found) {
    if (isFirebaseConfigured) {
      unseededDemoIds.add(found.id);
    }
    return found.id;
  }
  return null;
}

/**
 * Fetch institution data by ID
 */
export async function getInstitutionById(institutionId: string): Promise<Institution | null> {
  if (isFirebaseConfigured && db && !unseededDemoIds.has(institutionId)) {
    const path = `institutions/${institutionId}`;
    try {
      const snap = await getDoc(doc(db, 'institutions', institutionId));
      if (snap.exists()) {
        unseededDemoIds.delete(institutionId);
        return { id: snap.id, ...snap.data() } as Institution;
      }
      if (DEMO_INSTITUTIONS.some(i => i.id === institutionId)) {
        unseededDemoIds.add(institutionId);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  // Fallback to local
  const institutions = getLocalInstitutions();
  return institutions.find(i => i.id === institutionId) || null;
}
