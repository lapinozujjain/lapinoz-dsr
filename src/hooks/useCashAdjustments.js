import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, CASH_ADJUSTMENTS_COLLECTION } from '../firebase';

const toRecord = (docSnap) => ({ ...docSnap.data(), id: docSnap.id });

// Same normalization used throughout the app (useInventoryDailyRecords,
// App.jsx's outletEntries, etc.): trim + uppercase so a stray casing or
// whitespace difference in the stored `outlet` field doesn't silently
// filter out records that are actually a match.
const normalizeOutlet = (value) => (value || '').trim().toUpperCase();

// Ad-hoc cash expenses logged from the Dashboard's "Cash in Hand" tile —
// a separate ledger from a DSR entry's own `expenses` array. These only
// ever reduce the Cash in Hand figure; they're never folded into
// totalExpense or any DSR report total.
//
// Modeled directly on useInventoryDailyRecords in useInventory.js: fetch
// the whole collection and filter client-side by normalized outlet,
// rather than an exact Firestore where('outlet','==',outlet), for the
// same reason — an exact match silently returns nothing on any
// casing/whitespace mismatch instead of erroring.
export function useCashAdjustments(user, outlet, enabled = true) {
  const [adjustments, setAdjustments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !enabled) {
      setAdjustments([]);
      setLoading(!!user && !enabled);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(collection(db, CASH_ADJUSTMENTS_COLLECTION), (snapshot) => {
      const all = snapshot.docs.map(toRecord);
      setAdjustments(all.filter(a => normalizeOutlet(a.outlet) === normalizeOutlet(outlet)));
      setLoading(false);
    }, (error) => {
      console.error('Error fetching cash adjustments:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, outlet, enabled]);

  return { adjustments, loading };
}
