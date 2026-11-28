import { err, ok, type Result } from "./result";

export interface QueryParameter {
  key: string;
  value: string;
}

export interface ParsedUrl {
  href: string;
  protocol: string;
  username: string;
  password: string;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  params: QueryParameter[];
  inferredScheme: boolean;
}

export function parseUrl(input: string): Result<ParsedUrl> {
  const trimmed = input.trim();
  if (trimmed === "") return err("Enter a URL.");
  let candidate = trimmed;
  let inferredScheme = false;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate) && !/^(mailto|tel|data|blob):/i.test(candidate)) {
    candidate = `https://${candidate.replace(/^\/\//, "")}`;
    inferredScheme = true;
  }
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return err("That does not look like a valid URL. Include a host, e.g. https://example.com/path?q=1");
  }
  const params: QueryParameter[] = [];
  url.searchParams.forEach((value, key) => params.push({ key, value }));
  return ok({
    href: url.href,
    protocol: url.protocol.replace(/:$/, ""),
    username: url.username,
    password: url.password,
    host: url.host,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    origin: url.origin,
    params,
    inferredScheme,
  });
}

export function parseQuery(input: string): QueryParameter[] {
  let query = input.trim();
  const questionMark = query.indexOf("?");
  if (questionMark >= 0) query = query.slice(questionMark + 1);
  query = query.replace(/#.*$/, "");
  if (query.startsWith("?")) query = query.slice(1);
  const params: QueryParameter[] = [];
  new URLSearchParams(query).forEach((value, key) => params.push({ key, value }));
  return params;
}

export function duplicateKeys(params: QueryParameter[]): string[] {
  const counts = new Map<string, number>();
  for (const param of params) counts.set(param.key, (counts.get(param.key) ?? 0) + 1);
  return Array.from(counts)
    .filter(([, count]) => count > 1)
    .map(([key]) => key);
}

export interface StatusCode {
  code: number;
  name: string;
  group: string;
  description: string;
}

const STATUS_CODES: StatusCode[] = [
  { code: 100, name: "Continue", group: "Informational", description: "The server received the request headers and the client should proceed to send the body." },
  { code: 101, name: "Switching Protocols", group: "Informational", description: "The server is switching protocols as requested by the client via the Upgrade header." },
  { code: 102, name: "Processing", group: "Informational", description: "The server has received and is processing the request, but no response is available yet." },
  { code: 103, name: "Early Hints", group: "Informational", description: "Hints about resources the server expects the client to need, sent before the final response." },
  { code: 200, name: "OK", group: "Success", description: "The request succeeded. The payload depends on the method used." },
  { code: 201, name: "Created", group: "Success", description: "A new resource was created as a result of the request." },
  { code: 202, name: "Accepted", group: "Success", description: "The request was accepted for processing but has not completed." },
  { code: 203, name: "Non-Authoritative Information", group: "Success", description: "The returned metadata came from a local or third-party copy, not the origin server." },
  { code: 204, name: "No Content", group: "Success", description: "The request succeeded and there is no body to return." },
  { code: 205, name: "Reset Content", group: "Success", description: "The client should reset the document view that submitted the request." },
  { code: 206, name: "Partial Content", group: "Success", description: "A partial response to a Range request." },
  { code: 207, name: "Multi-Status", group: "Success", description: "Multiple independent status codes for a WebDAV request." },
  { code: 208, name: "Already Reported", group: "Success", description: "Members of a DAV binding were already reported in an earlier response." },
  { code: 226, name: "IM Used", group: "Success", description: "The server applied one or more instance manipulations to the response." },
  { code: 300, name: "Multiple Choices", group: "Redirection", description: "The request has more than one possible response; the client may pick one." },
  { code: 301, name: "Moved Permanently", group: "Redirection", description: "The resource moved permanently. Clients should use the new URL." },
  { code: 302, name: "Found", group: "Redirection", description: "The resource is temporarily at another URL. Clients should keep using the original URL." },
  { code: 303, name: "See Other", group: "Redirection", description: "The client should retrieve the result with a GET at another URL." },
  { code: 304, name: "Not Modified", group: "Redirection", description: "The cached copy is still valid; no body is sent." },
  { code: 305, name: "Use Proxy", group: "Redirection", description: "Deprecated. The resource must be accessed through the given proxy." },
  { code: 307, name: "Temporary Redirect", group: "Redirection", description: "Temporary redirect that preserves the request method and body." },
  { code: 308, name: "Permanent Redirect", group: "Redirection", description: "Permanent redirect that preserves the request method and body." },
  { code: 400, name: "Bad Request", group: "Client error", description: "The server cannot process the request due to malformed syntax or invalid data." },
  { code: 401, name: "Unauthorized", group: "Client error", description: "Authentication is required and missing or invalid. Despite the name, it is about authentication." },
  { code: 402, name: "Payment Required", group: "Client error", description: "Reserved for digital payment systems; rarely used." },
  { code: 403, name: "Forbidden", group: "Client error", description: "The client is authenticated but does not have permission for the resource." },
  { code: 404, name: "Not Found", group: "Client error", description: "The server cannot find the requested resource." },
  { code: 405, name: "Method Not Allowed", group: "Client error", description: "The resource exists but does not support this HTTP method." },
  { code: 406, name: "Not Acceptable", group: "Client error", description: "No representation matching the Accept headers is available." },
  { code: 407, name: "Proxy Authentication Required", group: "Client error", description: "The client must authenticate with the proxy first." },
  { code: 408, name: "Request Timeout", group: "Client error", description: "The server timed out waiting for the request." },
  { code: 409, name: "Conflict", group: "Client error", description: "The request conflicts with the current state of the resource, such as an edit collision." },
  { code: 410, name: "Gone", group: "Client error", description: "The resource is permanently gone and no forwarding address is known." },
  { code: 411, name: "Length Required", group: "Client error", description: "The request needs a valid Content-Length header." },
  { code: 412, name: "Precondition Failed", group: "Client error", description: "A precondition from the request headers evaluated to false." },
  { code: 413, name: "Content Too Large", group: "Client error", description: "The request body exceeds limits the server is willing to process." },
  { code: 414, name: "URI Too Long", group: "Client error", description: "The requested URI is longer than the server will accept." },
  { code: 415, name: "Unsupported Media Type", group: "Client error", description: "The request payload format is not supported by the resource." },
  { code: 416, name: "Range Not Satisfiable", group: "Client error", description: "The Range header cannot be fulfilled for this resource." },
  { code: 417, name: "Expectation Failed", group: "Client error", description: "The Expect header could not be met by the server." },
  { code: 418, name: "I'm a teapot", group: "Client error", description: "April Fools' RFC 2324 status; also used by some APIs for playful rejections." },
  { code: 421, name: "Misdirected Request", group: "Client error", description: "The request was sent to a server that cannot produce a response for this origin." },
  { code: 422, name: "Unprocessable Content", group: "Client error", description: "The syntax is valid but the content is semantically invalid, common in validation APIs." },
  { code: 423, name: "Locked", group: "Client error", description: "The resource is locked, used by WebDAV." },
  { code: 424, name: "Failed Dependency", group: "Client error", description: "The request failed because a dependent action failed." },
  { code: 425, name: "Too Early", group: "Client error", description: "The server is unwilling to risk processing a request that might be replayed." },
  { code: 426, name: "Upgrade Required", group: "Client error", description: "The client must switch to a different protocol such as TLS." },
  { code: 428, name: "Precondition Required", group: "Client error", description: "The server requires the request to be conditional to avoid lost updates." },
  { code: 429, name: "Too Many Requests", group: "Client error", description: "The client sent too many requests in a given amount of time. Check Retry-After." },
  { code: 431, name: "Request Header Fields Too Large", group: "Client error", description: "The request headers exceed the server's size limit." },
  { code: 451, name: "Unavailable For Legal Reasons", group: "Client error", description: "The resource is unavailable due to legal requirements or censorship." },
  { code: 500, name: "Internal Server Error", group: "Server error", description: "The server encountered an unexpected condition it could not handle." },
  { code: 501, name: "Not Implemented", group: "Server error", description: "The server does not support the functionality required to fulfill the request." },
  { code: 502, name: "Bad Gateway", group: "Server error", description: "A gateway or proxy received an invalid response from an upstream server." },
  { code: 503, name: "Service Unavailable", group: "Server error", description: "The server is temporarily unable to handle requests, often due to overload or maintenance." },
  { code: 504, name: "Gateway Timeout", group: "Server error", description: "A gateway or proxy did not receive a response from an upstream server in time." },
  { code: 505, name: "HTTP Version Not Supported", group: "Server error", description: "The server does not support the HTTP version used in the request." },
  { code: 506, name: "Variant Also Negotiates", group: "Server error", description: "Transparent content negotiation resulted in a circular reference." },
  { code: 507, name: "Insufficient Storage", group: "Server error", description: "The server cannot store the representation needed to complete the request." },
  { code: 508, name: "Loop Detected", group: "Server error", description: "The server detected an infinite loop while processing a WebDAV request." },
  { code: 510, name: "Not Extended", group: "Server error", description: "Further extensions to the request are required for the server to fulfill it." },
  { code: 511, name: "Network Authentication Required", group: "Server error", description: "The client needs to authenticate to gain network access, often a captive portal." },
];

export function statusCodes(): StatusCode[] {
  return STATUS_CODES;
}

export interface MimeType {
  type: string;
  extensions: string;
  description: string;
}

const MIME_TYPES: MimeType[] = [
  { type: "text/plain", extensions: "txt", description: "Plain text without markup." },
  { type: "text/html", extensions: "html, htm", description: "HTML documents." },
  { type: "text/css", extensions: "css", description: "Cascading style sheets." },
  { type: "text/csv", extensions: "csv", description: "Comma-separated values." },
  { type: "text/markdown", extensions: "md, markdown", description: "Markdown documents." },
  { type: "text/javascript", extensions: "js, mjs", description: "JavaScript source, also served as application/javascript." },
  { type: "text/xml", extensions: "xml", description: "XML documents." },
  { type: "text/event-stream", extensions: "—", description: "Server-sent events stream." },
  { type: "text/calendar", extensions: "ics", description: "iCalendar data." },
  { type: "text/vcard", extensions: "vcf", description: "vCard contact data." },
  { type: "application/json", extensions: "json", description: "JSON data." },
  { type: "application/ld+json", extensions: "jsonld", description: "JSON-LD linked data." },
  { type: "application/problem+json", extensions: "—", description: "Machine-readable HTTP API error details (RFC 9457)." },
  { type: "application/vnd.api+json", extensions: "—", description: "JSON:API documents." },
  { type: "application/x-ndjson", extensions: "ndjson, jsonl", description: "Newline-delimited JSON stream." },
  { type: "application/xml", extensions: "xml", description: "Generic XML application data." },
  { type: "application/pdf", extensions: "pdf", description: "Portable Document Format." },
  { type: "application/zip", extensions: "zip", description: "ZIP archive." },
  { type: "application/gzip", extensions: "gz", description: "Gzip-compressed data." },
  { type: "application/x-tar", extensions: "tar", description: "Tar archive." },
  { type: "application/x-7z-compressed", extensions: "7z", description: "7-Zip archive." },
  { type: "application/x-rar-compressed", extensions: "rar", description: "RAR archive." },
  { type: "application/octet-stream", extensions: "bin", description: "Arbitrary binary data; triggers a download in browsers." },
  { type: "application/wasm", extensions: "wasm", description: "WebAssembly binary module." },
  { type: "application/rtf", extensions: "rtf", description: "Rich Text Format." },
  { type: "application/epub+zip", extensions: "epub", description: "EPUB e-book." },
  { type: "application/msword", extensions: "doc", description: "Legacy Microsoft Word document." },
  { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", extensions: "docx", description: "Microsoft Word document (OOXML)." },
  { type: "application/vnd.ms-excel", extensions: "xls", description: "Legacy Microsoft Excel workbook." },
  { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", extensions: "xlsx", description: "Microsoft Excel workbook (OOXML)." },
  { type: "application/vnd.ms-powerpoint", extensions: "ppt", description: "Legacy Microsoft PowerPoint presentation." },
  { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation", extensions: "pptx", description: "Microsoft PowerPoint presentation (OOXML)." },
  { type: "application/x-www-form-urlencoded", extensions: "—", description: "Default HTML form submission body." },
  { type: "multipart/form-data", extensions: "—", description: "Form body with files or binary parts." },
  { type: "multipart/mixed", extensions: "—", description: "Multiple independent body parts." },
  { type: "image/jpeg", extensions: "jpg, jpeg", description: "JPEG image." },
  { type: "image/png", extensions: "png", description: "PNG image with lossless compression." },
  { type: "image/gif", extensions: "gif", description: "GIF image, supports animation." },
  { type: "image/webp", extensions: "webp", description: "WebP image." },
  { type: "image/avif", extensions: "avif", description: "AVIF image." },
  { type: "image/svg+xml", extensions: "svg", description: "Scalable Vector Graphics." },
  { type: "image/x-icon", extensions: "ico", description: "Favicon icon." },
  { type: "image/bmp", extensions: "bmp", description: "Bitmap image." },
  { type: "image/tiff", extensions: "tif, tiff", description: "TIFF image." },
  { type: "image/heic", extensions: "heic", description: "HEIC photo, common on Apple devices." },
  { type: "audio/mpeg", extensions: "mp3", description: "MPEG audio." },
  { type: "audio/ogg", extensions: "ogg, oga", description: "Ogg audio container." },
  { type: "audio/wav", extensions: "wav", description: "Waveform audio." },
  { type: "audio/webm", extensions: "weba", description: "WebM audio." },
  { type: "audio/aac", extensions: "aac", description: "AAC audio." },
  { type: "audio/flac", extensions: "flac", description: "FLAC lossless audio." },
  { type: "video/mp4", extensions: "mp4", description: "MP4 video." },
  { type: "video/webm", extensions: "webm", description: "WebM video." },
  { type: "video/ogg", extensions: "ogv", description: "Ogg video." },
  { type: "video/quicktime", extensions: "mov", description: "QuickTime video." },
  { type: "video/x-msvideo", extensions: "avi", description: "AVI video." },
  { type: "font/woff", extensions: "woff", description: "Web Open Font Format." },
  { type: "font/woff2", extensions: "woff2", description: "Web Open Font Format 2." },
  { type: "font/ttf", extensions: "ttf", description: "TrueType font." },
  { type: "font/otf", extensions: "otf", description: "OpenType font." },
];

export function mimeTypes(): MimeType[] {
  return MIME_TYPES;
}

export interface HttpHeader {
  name: string;
  direction: "Request" | "Response" | "Both";
  description: string;
}

const HEADERS: HttpHeader[] = [
  { name: "Accept", direction: "Request", description: "Media types the client can handle, with optional quality weights." },
  { name: "Accept-Encoding", direction: "Request", description: "Compression algorithms the client supports, e.g. gzip, br." },
  { name: "Accept-Language", direction: "Request", description: "Preferred natural languages for the response." },
  { name: "Authorization", direction: "Request", description: "Credentials for the request, e.g. Bearer tokens or Basic auth." },
  { name: "Cache-Control", direction: "Both", description: "Caching directives such as no-store, max-age or must-revalidate." },
  { name: "Connection", direction: "Both", description: "Connection options such as keep-alive or close." },
  { name: "Content-Length", direction: "Both", description: "Body size in bytes." },
  { name: "Content-Type", direction: "Both", description: "Media type of the body, including charset where relevant." },
  { name: "Cookie", direction: "Request", description: "Cookies previously set by the server for this origin." },
  { name: "Host", direction: "Request", description: "Target host and port, required in HTTP/1.1." },
  { name: "If-Match", direction: "Request", description: "Conditional request; proceed only if the ETag matches." },
  { name: "If-Modified-Since", direction: "Request", description: "Return the resource only if it changed after this date." },
  { name: "If-None-Match", direction: "Request", description: "Return 304 if the ETag still matches the client's copy." },
  { name: "Origin", direction: "Request", description: "Origin that initiated a cross-origin request; used for CORS." },
  { name: "Range", direction: "Request", description: "Request only part of a resource, e.g. bytes=0-1023." },
  { name: "Referer", direction: "Request", description: "URL of the page that linked to the requested resource." },
  { name: "User-Agent", direction: "Request", description: "Client software identification string." },
  { name: "Accept-CH", direction: "Response", description: "Client hints the server would like the browser to send." },
  { name: "Access-Control-Allow-Credentials", direction: "Response", description: "Whether the response may be exposed when credentials are included." },
  { name: "Access-Control-Allow-Headers", direction: "Response", description: "Request headers allowed in a preflighted CORS request." },
  { name: "Access-Control-Allow-Methods", direction: "Response", description: "HTTP methods allowed for cross-origin requests." },
  { name: "Access-Control-Allow-Origin", direction: "Response", description: "Origins allowed to read the response, or *." },
  { name: "Access-Control-Max-Age", direction: "Response", description: "How long a CORS preflight result may be cached, in seconds." },
  { name: "Age", direction: "Response", description: "Time in seconds the response spent in a shared cache." },
  { name: "Content-Disposition", direction: "Response", description: "Whether the body should display inline or download as a file." },
  { name: "Content-Encoding", direction: "Response", description: "Compression applied to the body, e.g. br or gzip." },
  { name: "Content-Security-Policy", direction: "Response", description: "Restricts which resources the page may load and execute." },
  { name: "Date", direction: "Response", description: "When the response was generated, in HTTP-date format." },
  { name: "ETag", direction: "Response", description: "Opaque version identifier used for conditional requests." },
  { name: "Expires", direction: "Response", description: "Date after which the response is considered stale." },
  { name: "Last-Modified", direction: "Response", description: "When the resource was last changed." },
  { name: "Link", direction: "Response", description: "Relationships to other resources, used for pagination and preloading." },
  { name: "Location", direction: "Response", description: "Target URL for redirects or newly created resources." },
  { name: "Permissions-Policy", direction: "Response", description: "Controls which browser features the page may use." },
  { name: "Retry-After", direction: "Response", description: "How long the client should wait before retrying, in seconds or a date." },
  { name: "Server", direction: "Response", description: "Software information about the origin server." },
  { name: "Set-Cookie", direction: "Response", description: "Sets a cookie with attributes such as HttpOnly, Secure and SameSite." },
  { name: "Strict-Transport-Security", direction: "Response", description: "Forces HTTPS for future requests to this host (HSTS)." },
  { name: "Vary", direction: "Response", description: "Request headers that change the cached representation." },
  { name: "WWW-Authenticate", direction: "Response", description: "Authentication scheme required for a 401 response." },
  { name: "X-Content-Type-Options", direction: "Response", description: "With nosniff, stops MIME-type sniffing." },
  { name: "X-Frame-Options", direction: "Response", description: "Legacy clickjacking protection: DENY or SAMEORIGIN." },
  { name: "Cross-Origin-Opener-Policy", direction: "Response", description: "Isolates the browsing context from cross-origin windows." },
  { name: "Cross-Origin-Resource-Policy", direction: "Response", description: "Restricts which origins may load this resource." },
  { name: "Transfer-Encoding", direction: "Both", description: "Encoding used to transfer the body, e.g. chunked." },
  { name: "Upgrade", direction: "Both", description: "Requests a protocol switch, e.g. to WebSocket." },
  { name: "Via", direction: "Both", description: "Proxies and gateways a message passed through." },
  { name: "Warning", direction: "Both", description: "Deprecated status hints about caching or transformations." },
  { name: "Idempotency-Key", direction: "Request", description: "Client-generated key so retries of a mutation are not applied twice." },
  { name: "X-Requested-With", direction: "Request", description: "Legacy marker (XMLHttpRequest) used for CSRF checks." },
  { name: "X-Forwarded-For", direction: "Request", description: "De facto header listing the client and proxy IP chain." },
];

export function httpHeaders(): HttpHeader[] {
  return HEADERS;
}

export function searchReference<T>(items: T[], query: string, keys: Array<keyof T>): T[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") return items;
  return items.filter((item) =>
    keys.some((key) => String(item[key] ?? "").toLowerCase().includes(needle)),
  );
}
