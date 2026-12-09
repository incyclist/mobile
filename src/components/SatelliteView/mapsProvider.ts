import type { MapsLicenseSource } from 'incyclist-services';

/**
 * Where Satellite View gets its imagery from. Metro picks mapsProvider.android.ts or
 * mapsProvider.ios.ts per platform; this file is the fallback for tooling that does not
 * resolve platform extensions (typecheck, Jest, Storybook).
 */
export const SATELLITE_LICENSE_SOURCE: MapsLicenseSource = { provider: 'google', licenseType: 'native' };
