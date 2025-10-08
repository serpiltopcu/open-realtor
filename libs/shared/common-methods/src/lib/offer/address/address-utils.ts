import { AbstractControl } from '@angular/forms';

export function getForPlaceAddress(
  comp: any[] | undefined,
  type: string,
  which: 'long_name' | 'short_name' = 'long_name'
) {
  return comp?.find((c) => c.types.includes(type))?.[which];
}

export function formatAddress(place: any, opts?: { hideUS?: boolean }): string {
  const c = place.address_components ?? [];
  const streetNumber = getForPlaceAddress(c, 'street_number');
  const route =
    getForPlaceAddress(c, 'route', 'short_name') ||
    getForPlaceAddress(c, 'route');
  const city =
    getForPlaceAddress(c, 'locality') ||
    getForPlaceAddress(c, 'postal_town') ||
    getForPlaceAddress(c, 'sublocality') ||
    getForPlaceAddress(c, 'administrative_area_level_3');
  const state = getForPlaceAddress(
    c,
    'administrative_area_level_1',
    'short_name'
  );
  const zip = getForPlaceAddress(c, 'postal_code');
  const line1 = [streetNumber, route].filter(Boolean).join(' ');
  const line2 = [city, state, zip].filter(Boolean).join(', ');
  return [line1, line2].filter(Boolean).join(', ');
}

export function splitFullName(fullName: string, isReturnName: boolean): string {
  const parts = fullName.trim().split(' ');
  if (parts.length === 1) return isReturnName ? parts[0] : '';
  return isReturnName ? parts.slice(0, -1).join(' ') : parts[parts.length - 1];
}

export function setControlError(
  ctrl: AbstractControl | null,
  key: string,
  val: any
) {debugger
  if (!ctrl) return;
  const errors = { ...(ctrl.errors || {}) };
  errors[key] = val;
  ctrl.setErrors(errors);
  ctrl.markAsTouched();
}

export function clearControlError(ctrl: AbstractControl | null, key: string) {
  if (!ctrl) return;
  const errors = { ...(ctrl.errors || {}) };
  delete errors[key];
  const hasOther = Object.keys(errors).length > 0;
  ctrl.setErrors(hasOther ? errors : null);
}
