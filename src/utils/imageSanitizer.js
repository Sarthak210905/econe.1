import { isValidImageUrl } from './validateUrl';

// Replace invalid image src values with an empty string (prevents browser from attempting invalid fetch)
export function initImageSanitizer() {
  if (typeof window === 'undefined' || !window.document) return;

  const sanitize = (img) => {
    try {
      const src = img.getAttribute('src') || '';
      if (!src) return;
      if (!isValidImageUrl(src)) {
        // mark and remove to avoid invalid network requests
        img.setAttribute('data-invalid-src', src);
        img.removeAttribute('src');
      }
    } catch (e) {
      // ignore
    }
  };

  // Sanitize existing imgs
  Array.from(document.getElementsByTagName('img')).forEach(sanitize);

  // Observe future changes
  const mo = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'attributes' && m.attributeName === 'src' && m.target.tagName === 'IMG') {
        sanitize(m.target);
      }
      if (m.type === 'childList') {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            if (node.tagName === 'IMG') sanitize(node);
            node.querySelectorAll && node.querySelectorAll('img').forEach(sanitize);
          }
        });
      }
    }
  });

  mo.observe(document.documentElement || document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src'],
  });
}
