export const getImageUrl = (url) => {
  if (!url || url === 'null' || url === 'undefined') return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads')) {
    return `http://localhost:5000${url}`;
  }
  return url;
};
