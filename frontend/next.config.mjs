
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const backendUrl = process.env.BACKEND_URL;

function getHostname(url) {
  if (!url) return undefined;

  try {
    return new URL(url).hostname;
  } catch {
    return undefined;
  }
}

const supabaseHostname = getHostname(supabaseUrl);
const backendHostname = getHostname(backendUrl);

const remotePatterns = [
  { protocol: "https", hostname: "*.supabase.co" },

  ...(supabaseHostname
    ? [{ protocol: "https", hostname: supabaseHostname }]
    : []),

  ...(backendHostname
    ? [{ protocol: "https", hostname: backendHostname }]
    : []),
];

const nextConfig = {
  images: {
    remotePatterns,
  },

  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },

  cacheComponents: true,
  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
