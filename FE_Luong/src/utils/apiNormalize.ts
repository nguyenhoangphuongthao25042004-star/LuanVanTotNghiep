// Extracted from the duplicated unwrap/toArray helpers previously copy-pasted
// across hr/bangchamcong.tsx and employee/bangchamcong.tsx.
export const unwrap = (response: any) => response?.data?.data ?? response?.data ?? response;

export const toArray = (value: any, keys: string[] = []) => {
  const data = unwrap(value);
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
};
