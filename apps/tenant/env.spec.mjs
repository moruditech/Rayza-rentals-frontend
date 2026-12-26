/** Public values, sent to the browser. */
export const publicEnvSpec = /** @type {const} */ ({
  NEXT_PUBLIC_SITE_URL: 'origin',
  NEXT_PUBLIC_API_URL: 'origin',
  NEXT_PUBLIC_LANDLORD_URL: 'origin',
});

/** Server only. Never import these into a client component. */
export const serverEnvSpec = /** @type {const} */ ({
  API_INTERNAL_URL: 'origin',
  IMAGE_ORIGINS: 'origins',
  REVALIDATE_SECRET: 'secret',
  TENANT_SERVER_SECRET: 'secret',
});
