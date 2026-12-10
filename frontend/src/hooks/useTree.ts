import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context';
import { supabase } from '../lib/supabaseClient';
import { fetchTree, fetchCare, stageIndex, todayISO, type CoupleTree, type TreeCare, type CareAction } from '../tree';

// Shared by the Our Tree screen and the Home dashboard card: loads the tree +
// its care log, keeps both live via realtime (the partner's watering appears
// without a refresh), and derives stage / who-did-what-today.
export function useTree() {
  const { myProfile, partnerProfile } = useApp();
  const [tree, setTree] = useState<CoupleTree | null>(null);
  const [care, setCare] = useState<TreeCare[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const t = await fetchTree();
    setTree(t);
    setCare(t ? await fetchCare(t.id) : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const coupleId = myProfile?.coupleId;
    if (!coupleId) return;
    // Unique per hook instance: Home and the Tree screen are mounted together
    // (screens are kept alive), and two subscribers sharing one channel name
    // would collide.
    const channel = supabase
      .channel(`tree-${coupleId}-${Math.random().toString(36).slice(2, 8)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tree_care' }, () => { load(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'couple_trees' }, () => { load(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [myProfile?.coupleId, load]);

  const today = todayISO();
  const points = care.length;
  const stage = stageIndex(points);

  const doneToday = useMemo(() => {
    const by = (pid?: string) => new Set<CareAction>(care.filter(c => c.date === today && c.profileId === pid).map(c => c.action));
    return { me: by(myProfile?.id), partner: by(partnerProfile?.id) };
  }, [care, today, myProfile?.id, partnerProfile?.id]);

  return { tree, setTree, care, setCare, loading, load, points, stage, doneToday, today };
}
