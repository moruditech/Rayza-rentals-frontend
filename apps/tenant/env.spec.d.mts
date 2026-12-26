export const publicEnvSpec: {
  readonly NEXT_PUBLIC_SITE_URL: 'origin';
  readonly NEXT_PUBLIC_API_URL: 'origin';
  readonly NEXT_PUBLIC_LANDLORD_URL: 'origin';
};

export const serverEnvSpec: {
  readonly API_INTERNAL_URL: 'origin';
  readonly IMAGE_ORIGINS: 'origins';
  readonly REVALIDATE_SECRET: 'secret';
  readonly TENANT_SERVER_SECRET: 'secret';
};
