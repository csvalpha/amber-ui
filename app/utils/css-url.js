// Builds a CSS `url("...")` value from a URL that comes from the API, so it
// cannot close the string and add its own declarations to a style attribute.
export default function cssUrl(url) {
  const escaped = String(url).replace(
    /["\\\n\r\f]/g,
    (char) => `\\${char.charCodeAt(0).toString(16)} `
  );
  return `url("${escaped}")`;
}
