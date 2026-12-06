/** @type {import('next').NextConfig} */
const nextConfig = {
  // The careers form saves to the shared Supabase project (schema "sparkthunder").
  // Both values are public by design.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: 'https://bcjudgwjteqgujhvbhpx.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'sb_publishable_56nXyEHgzKy_S0T_Cct5dw_Gf_MwDD-',
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: '/brands/roll-combat-vtt', destination: '/brands/roll-combat', permanent: true },
    ];
  },
};

module.exports = nextConfig;
