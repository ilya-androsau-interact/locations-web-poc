import type {NextConfig} from 'next';

// On GitHub Pages the site lives under https://<user>.github.io/<repo>/
// so every internal URL needs the repo-name prefix. In dev we leave it
// empty. The GH Actions workflow sets NEXT_PUBLIC_BASE_PATH to the
// repo's path when building for deployment.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  basePath,
  trailingSlash: true,
  images: {unoptimized: true},
};

export default nextConfig;
