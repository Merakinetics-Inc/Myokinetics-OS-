/* ═══ MYOKINETICS OS v4 — CONFIG for hosted builds ═══
   Fill these in when Myo is deployed at its own web address, so members never see the setup form.
   supabaseKey must be the PUBLISHABLE key (sb_publishable_…) or the legacy anon key. It is designed to be
   public; Row Level Security (supabase/schema.sql) is what protects member data.
   Never put a secret or service_role key here. Those belong only in the wearables proxy. */
window.MYO_CONFIG = window.MYO_CONFIG || {
  supabaseUrl: 'https://bnunlrbinlssvbycrvps.supabase.co',  // e.g. https://your-project.supabase.co
  supabaseKey: 'sb_publishable_2EIezrzPGKsJvwPTHQiIcQ_SMOxUZCi',  // e.g. sb_publishable_…
  wearablesProxy: 'https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/wearables', // e.g. https://your-project.supabase.co/functions/v1/wearables (supabase/WEARABLES_PROXY.md)
  ingestApi: 'https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/ingest',      // e.g. https://your-project.supabase.co/functions/v1/ingest (supabase/INGEST_API.md); defaults to the project's
  myoAi: 'off',   // paused: Coach answers on the device. To resume, see supabase/MYO_AI.md and set https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/myo-ai
  contentScan: 'https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/content-scan', // lesson attention test, admins only (supabase/CONTENT_SCAN.md); answers once SAPIENT_API_KEY is set
  posthogKey: 'phc_sJofVGHhqWgySh2qVESzbsaQdkWFed4WgoZAMV3xVkjP',  // PostHog project token: public by design, write-only (js/analytics.js, opt-in)
  posthogHost: 'https://us.i.posthog.com',                       // PostHog US cloud ingestion
  analyticsHost: 'merakinetics-inc.github.io',                   // analytics run only on this host, never inside Claude or locally
  feedbackEmail: 'hahmed035@gmail.com',   // where beta feedback goes (js/beta.js): the business contact the start page already shows, until there is a company inbox. Empty = the form copies the report instead of opening email
  oauthProviders: []                                                              // add 'google' and/or 'apple' once they are enabled in Supabase Auth
};
