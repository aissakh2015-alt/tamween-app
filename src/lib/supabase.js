import { createClient } from '@supabase/supabase-js';

// ⚠️ استبدل هذه القيم بقيمك من Supabase
const SUPABASE_URL = 'prelyowvsrriewntqvnl';
const SUPABASE_ANON_KEY = 'eu-west-1';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);