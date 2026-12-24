import pkg from '@next/env';
const { loadEnvConfig } = pkg;

loadEnvConfig(process.cwd());

const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: '/gerador', destination: '/', permanent: false }];
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;
