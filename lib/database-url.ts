const LEGACY_SSL_MODES = new Set(["prefer", "require", "verify-ca"]);

/** Keep pg's current certificate checks after sslmode=require stops implying verify-full. */
export function postgresConnectionString(connectionString: string) {
  return connectionString.replace(/([?&]sslmode=)([^&]*)/gi, (match, prefix: string, mode: string) =>
    LEGACY_SSL_MODES.has(mode.toLowerCase()) ? `${prefix}verify-full` : match,
  );
}
