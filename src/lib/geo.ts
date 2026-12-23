import { useEffect, useState } from 'react';
import geoBdRaw from '../data/geo-bd.json';

export interface GeoUpazila {
  id: string;
  name_bn: string;
  name_en: string;
  union_count: number;
}

export interface GeoDistrict {
  id: string;
  name_bn: string;
  name_en: string;
  upazilas: GeoUpazila[];
}

export interface GeoDivision {
  id: string;
  name_bn: string;
  name_en: string;
  districts: GeoDistrict[];
}

export interface GeoUnion {
  id: string;
  name_bn: string;
  name_en: string;
}

export const BD_DIVISIONS: GeoDivision[] = (geoBdRaw as { divisions: GeoDivision[] }).divisions;

export function getAllDistricts(): Array<GeoDistrict & { division_id: string }> {
  return BD_DIVISIONS.flatMap(div =>
    div.districts.map(dist => ({ ...dist, division_id: div.id }))
  );
}

export function getDistrictsByDivision(divisionId?: string): GeoDistrict[] {
  if (!divisionId) return [];
  const div = BD_DIVISIONS.find(d => d.id.toLowerCase() === divisionId.toLowerCase());
  return div?.districts || [];
}

export function findDistrictById(districtId?: string, divisionId?: string): GeoDistrict | undefined {
  if (!districtId) return undefined;
  const target = districtId.toLowerCase();
  if (divisionId) {
    const inDiv = getDistrictsByDivision(divisionId).find(d => d.id.toLowerCase() === target);
    if (inDiv) return inDiv;
  }
  for (const div of BD_DIVISIONS) {
    const found = div.districts.find(d => d.id.toLowerCase() === target);
    if (found) return found;
  }
  return undefined;
}

export function getUpazilasByDistrict(districtId?: string, divisionId?: string): GeoUpazila[] {
  return findDistrictById(districtId, divisionId)?.upazilas || [];
}

export function findUpazila(
  upazilaRef?: string,
  districtId?: string,
  divisionId?: string
): GeoUpazila | undefined {
  if (!upazilaRef) return undefined;
  const norm = upazilaRef.trim().toLowerCase();
  const list = districtId ? getUpazilasByDistrict(districtId, divisionId) : BD_DIVISIONS.flatMap(d => d.districts.flatMap(x => x.upazilas));
  return list.find(
    u => u.id === norm || u.name_bn.trim() === upazilaRef.trim() || u.name_en.trim().toLowerCase() === norm
  );
}

export function getDivisionNameBn(divisionId?: string): string {
  if (!divisionId) return '';
  return BD_DIVISIONS.find(d => d.id.toLowerCase() === divisionId.toLowerCase())?.name_bn || divisionId;
}

export function getDistrictNameBn(districtId?: string, divisionId?: string): string {
  if (!districtId) return '';
  return findDistrictById(districtId, divisionId)?.name_bn || districtId;
}

// Lazy-loaded & cached union registry (4,541 unions across 491 upazilas)
let unionsCache: Record<string, GeoUnion[]> | null = null;
let unionsPromise: Promise<Record<string, GeoUnion[]>> | null = null;

async function fetchAllUnions(): Promise<Record<string, GeoUnion[]>> {
  if (unionsCache) return unionsCache;
  if (!unionsPromise) {
    unionsPromise = fetch('/data/geo-unions.json')
      .then(res => {
        if (!res.ok) throw new Error(`Failed to load unions (${res.status})`);
        return res.json() as Promise<Record<string, GeoUnion[]>>;
      })
      .then(data => {
        unionsCache = data;
        return data;
      })
      .catch(err => {
        unionsPromise = null;
        console.warn('Could not load geo-unions.json:', err);
        return {};
      });
  }
  return unionsPromise;
}

export async function loadUnionsForUpazila(upazilaId?: string): Promise<GeoUnion[]> {
  if (!upazilaId) return [];
  const all = await fetchAllUnions();
  return all[String(upazilaId)] || [];
}

export function useGeoUnions(upazilaId?: string): { unions: GeoUnion[]; loading: boolean } {
  const [unions, setUnions] = useState<GeoUnion[]>(() => {
    if (upazilaId && unionsCache) {
      return unionsCache[String(upazilaId)] || [];
    }
    return [];
  });
  const [loading, setLoading] = useState<boolean>(Boolean(upazilaId && !unionsCache));

  useEffect(() => {
    let active = true;
    if (!upazilaId) {
      setUnions([]);
      setLoading(false);
      return;
    }
    if (unionsCache) {
      setUnions(unionsCache[String(upazilaId)] || []);
      setLoading(false);
      return;
    }
    setLoading(true);
    loadUnionsForUpazila(upazilaId)
      .then(list => {
        if (active) setUnions(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [upazilaId]);

  return { unions, loading };
}
