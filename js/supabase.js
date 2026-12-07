
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// First Choice Imports Supabase connection
const SUPABASE_URL = 'https://xaovxymrsrgdowzzrsmz.supabase.co';

const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_zjLHPk1KQ7ubzeAtOm1OUw_Xh-ta-mH';

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log('First Choice Imports: Supabase connection initialized.');
