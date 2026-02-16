// ===== Supabase Configuration =====
// Replace these values with your Supabase project credentials
// You can find these in your Supabase project settings: https://app.supabase.com/project/_/settings/api

const supabaseConfig = {
    url: 'https://znxmafmcwqklaoxjqbth.supabase.co', // e.g., 'https://xxxxxxxxxxxxx.supabase.co'
    // PENTING: Gunakan "anon" atau "public" key, BUKAN "service_role" key!
    // Anon key biasanya dimulai dengan "eyJ..." (JWT token)
    // Service role key dimulai dengan "sb_secret_" atau "eyJ..." tapi lebih panjang
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpueG1hZm1jd3FrbGFveGpxYnRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyMDg1NjAsImV4cCI6MjA4Mzc4NDU2MH0.t22oWmVkBCVD5zqs5tRTcoCYCASGqKKq-OwtbEo6t_k' // Ganti dengan anon/public key dari Supabase Dashboard > Settings > API
};

// ===== Instructions =====
// 1. Go to https://app.supabase.com
// 2. Create a new project or select an existing one
// 3. Go to Settings > API
// 4. Copy your Project URL and paste it above as 'url'
// 5. Copy your anon/public key and paste it above as 'anonKey'
// 6. Save this file

// ===== Example Configuration =====
// const supabaseConfig = {
//     url: 'https://abcdefghijklmnop.supabase.co',
//     anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.example'
// };
