export function safeAppPath(value: string | string[] | undefined): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.length > 1024) {
    return '/';
  }

  try {
    const decoded = decodeURIComponent(value);
    if (
      decoded.startsWith('//') ||
      /[\\\p{Cc}]/u.test(decoded) ||
      /[^\S ]|\s$/u.test(value) ||
      /%25/i.test(value) ||
      /%2f/i.test(value.split(/[?#]/, 1)[0])
    ) {
      return '/';
    }

    const origin = 'https://redirect.invalid';
    const url = new URL(value, origin);
    const pathname = decodeURIComponent(url.pathname);
    if (
      url.origin !== origin ||
      pathname.startsWith('//') ||
      /^\/(?:auth|api)(?:\/|$)/i.test(pathname)
    ) {
      return '/';
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return '/';
  }
}
