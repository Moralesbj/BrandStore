
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// ⚠️ FALTA TU 'ANON KEY'. DEBES PEGARLA ABAJO.
const SUPABASE_URL = 'https://dxnahszplrrrdfwhtpfr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vn0m39nmKuhyxuM1CCM7Nw_su3CAlOq';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
