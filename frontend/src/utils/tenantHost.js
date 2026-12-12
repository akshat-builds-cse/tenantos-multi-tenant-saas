export function getTenantSubdomain() {
  const host = window.location.hostname.toLowerCase();
  const parts = host.split(".");

  if (parts.length >= 2 && parts[0] !== "localhost" && parts[0] !== "www") {
    return parts[0];
  }

  const params = new URLSearchParams(window.location.search);
  return params.get("tenant")?.toLowerCase() || "default";
}
