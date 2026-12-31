// Paste your publishable key below. Never use the secret key.
const SUPABASE_URL = 'https://spwdxfjzmifaygaaeonj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ZaOU_o7f543iAIkrHWe3vA__1PD3oP3';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Returns 'pending', 'approved' or 'rejected' for the signed-in user
async function companyStatus(userId) {
  const { data, error } = await db.from('profiles')
    .select('companies(status)').eq('id', userId).single();
  if (error) throw error;
  return data.companies.status;
}