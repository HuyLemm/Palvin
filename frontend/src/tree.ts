import { supabase } from './lib/supabaseClient';

export type CareAction = 'water' | 'sun' | 'nutrient';

export const CARE_ACTIONS: { key: CareAction; label: string; emoji: string; done: string }[] = [
  { key: 'water',    label: 'Water',      emoji: '💧', done: 'Watered' },
  { key: 'sun',      label: 'Sunshine',   emoji: '☀️', done: 'Sunned' },
  { key: 'nutrient', label: 'Fertilizer', emoji: '🌱', done: 'Fed' },
];

export interface TreeCare {
  profileId: string;
  action: CareAction;
  date: string; // YYYY-MM-DD, UTC (matches the column default current_date)
}

export interface CoupleTree {
  id: string;
  name: string;
  plantedAt: string;
}

// Same UTC day as Postgres's current_date, so a care row's care_date and the
// "already done today?" check here never disagree (streak.ts does the same).
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// Growth stages of the caladium. `min` is the total number of care points
// (one per care row) needed to reach it. With both partners doing all three
// kinds of care that is 6 points a day, so the last stage is about a month in.
export const TREE_STAGES = [
  { min: 0,   name: 'Tuber',      hint: 'A little tuber, tucked into the soil. Give it its first drop of water.' },
  { min: 3,   name: 'Sprout',     hint: 'A pink spear is pushing up through the soil.' },
  { min: 8,   name: 'First leaf', hint: 'The very first heart-shaped leaf is unfurling.' },
  { min: 15,  name: 'Two leaves', hint: 'Two little leaves, already showing a hint of colour.' },
  { min: 25,  name: 'Young plant', hint: 'Three leaves now, standing tall on their stems.' },
  { min: 38,  name: 'Growing',    hint: 'The pot is filling up with leaves.' },
  { min: 54,  name: 'Leafy',      hint: 'Leaves overlapping, fresh and glossy.' },
  { min: 74,  name: 'Lush',       hint: 'A full, lush crown of heart-shaped leaves.' },
  { min: 98,  name: 'Colourful',  hint: 'Pink and red are spreading across every leaf.' },
  { min: 126, name: 'Radiant',    hint: 'Bright, veined and glowing — a real showpiece.' },
  { min: 160, name: 'Prized',     hint: 'The prettiest caladium on the whole windowsill.' },
  { min: 200, name: 'Legendary',  hint: 'Golden light, every leaf at its most vivid. All your care, in colour.' },
] as const;

export function stageIndex(points: number): number {
  let idx = 0;
  TREE_STAGES.forEach((s, i) => { if (points >= s.min) idx = i; });
  return idx;
}

export async function fetchTree(): Promise<CoupleTree | null> {
  const { data, error } = await supabase.from('couple_trees').select('id, name, planted_at').maybeSingle();
  if (error || !data) return null;
  return { id: data.id as string, name: data.name as string, plantedAt: data.planted_at as string };
}

export async function fetchCare(treeId: string): Promise<TreeCare[]> {
  const { data, error } = await supabase.from('tree_care').select('profile_id, action, care_date').eq('tree_id', treeId);
  if (error || !data) return [];
  return data.map(r => ({ profileId: r.profile_id as string, action: r.action as CareAction, date: r.care_date as string }));
}

// couple_id is unique, so planting twice (both partners tapping at once) just
// fails the second insert — the caller refetches and ends up with the one tree.
export async function plantTree(name: string) {
  return supabase.from('couple_trees').insert({ name });
}

export async function renameTree(id: string, name: string) {
  return supabase.from('couple_trees').update({ name }).eq('id', id);
}

// care_date and profile_id default server-side (current_date / auth.uid()).
// A repeat tap the same day hits the unique constraint (code 23505), which is
// fine — the caller treats that as "already done".
export async function careForTree(treeId: string, action: CareAction) {
  return supabase.from('tree_care').insert({ tree_id: treeId, action });
}
