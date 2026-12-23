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
 * Normalize a user-entered domain or hostname into a clean lowercase host.
 */
export function normalizeHost(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0]
    .split(':')[0]
    .replace(/^\.+|\.+$/g, '');
}

export function normalizeSubdomain(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Host-to-institution lookup function that reads domains/{host}
 * so custom domains & subdomains can be used seamlessly.
 */
export async function lookupInstitutionByHost(host: string): Promise<string | null> {
  const cleanHost = normalizeHost(host);

  if (isFirebaseConfigured && db) {
    const path = `domains/${cleanHost}`;
    try {
      const snap = await getDoc(doc(db, 'domains', cleanHost));
      if (snap.exists()) {
        const data = snap.data();
        if (data.status === 'disabled') return null;
        return data.institutionId || null;
      }
      return null;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  // Check demo mapping for localhost / preview subdomains
  const institutions = getLocalInstitutions();
  const matched = institutions.find(
    i => (i.custom_domain && normalizeHost(i.custom_domain) === cleanHost) ||
      (i.subdomain && cleanHost.startsWith(`${i.subdomain}.`)) ||
      i.slug === cleanHost
  );
  return matched ? matched.id : null;
}

/**
 * Resolve a custom domain or subdomain hostname to the mapped institution slug.
 * Skips localhost/IP/AI Studio preview hosts unless explicitly mapped in Firestore.
 */
export async function resolveHostSlug(host: string): Promise<string | null> {
  const cleanHost = normalizeHost(host);
  if (!cleanHost || cleanHost === 'localhost' || cleanHost === '127.0.0.1' || cleanHost.endsWith('.run.app')) {
    return null;
  }

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'domains', cleanHost));
      if (snap.exists()) {
        const data = snap.data();
        if (data.status !== 'disabled' && data.slug) {
          return String(data.slug);
        }
      }
    } catch (err) {
      console.warn('Host slug resolution skipped:', err);
    }
    return null;
  }

  const localInst = getLocalInstitutions().find(
    i => i.domain_status !== 'disabled' && (
      (i.custom_domain && normalizeHost(i.custom_domain) === cleanHost) ||
      (i.subdomain && cleanHost.startsWith(`${i.subdomain}.`))
    )
  );
  return localInst?.slug || null;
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
