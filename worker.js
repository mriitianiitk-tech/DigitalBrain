export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Same-origin proxy for Hugging Face model files (/hf/* -> https://huggingface.co/*)
    // Prevents ISP/CORS blocks when loading Xenova/all-MiniLM-L6-v2 in the browser.
    if (url.pathname.startsWith('/hf/')) {
      const targetUrl = 'https://huggingface.co/' + url.pathname.slice(4) + url.search;
      const upstream = await fetch(targetUrl, {
        method: request.method,
        redirect: 'follow',
        headers: {
          'User-Agent': 'DigitalBrainVaultExplorer/1.0',
        },
      });

      const headers = new Headers(upstream.headers);
      headers.set('Access-Control-Allow-Origin', '*');
      headers.set('Cache-Control', 'public, max-age=86400');
      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
