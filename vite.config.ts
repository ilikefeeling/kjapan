import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

function seoInjectionPlugin(env: Record<string, string>) {
  return {
    name: 'kjapan-seo-injection',
    transformIndexHtml(html: string) {
      const naverKey = (env.VITE_NAVER_SITE_VERIFICATION || process.env.VITE_NAVER_SITE_VERIFICATION || '').trim();
      const bingKey = (env.VITE_BING_SITE_VERIFICATION || process.env.VITE_BING_SITE_VERIFICATION || '').trim();
      const gaId = (env.VITE_GA_MEASUREMENT_ID || process.env.VITE_GA_MEASUREMENT_ID || '').trim();

      const verificationLines: string[] = [];
      if (naverKey) {
        verificationLines.push(`    <meta name="naver-site-verification" content="${naverKey}" />`);
      }
      if (bingKey) {
        verificationLines.push(`    <meta name="msvalidate.01" content="${bingKey}" />`);
      }

      const gaSnippet = gaId
        ? `    <!-- Google tag (gtag.js) -->\n    <script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}"></script>\n    <script>\n      window.dataLayer = window.dataLayer || [];\n      function gtag(){dataLayer.push(arguments);}\n      gtag('js', new Date());\n      gtag('config', '${gaId.replace(/'/g, '')}');\n    </script>`
        : '';

      return html
        .replace('    <!-- SEO_VERIFICATION_TAGS -->', verificationLines.join('\n'))
        .replace('    <!-- GA4_SCRIPT_TAG -->', gaSnippet);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss(), seoInjectionPlugin(env)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom'],
            'leaflet-vendor': ['leaflet'],
            'paypal-vendor': ['@paypal/react-paypal-js'],
            'lucide-vendor': ['lucide-react'],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      allowedHosts: true as const,
    },
  };
});
