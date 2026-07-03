const validateYear = (value: any) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const nam = Number(value);
  if (!Number.isInteger(nam) || nam < 1900) {
    throw new Error("INVALID_YEAR");
  }

  return nam;
};

const validatePeriod = (query: any) => {
  const now = new Date();
  const thang =
    query.thang === undefined || query.thang === ""
      ? now.getMonth() + 1
      : Number(query.thang);
  const nam =
    query.nam === undefined || query.nam === ""
      ? now.getFullYear()
      : Number(query.nam);

  if (!Number.isInteger(thang) || thang < 1 || thang > 12) {
    throw new Error("INVALID_MONTH");
  }

  if (!Number.isInteger(nam) || nam < 1900) {
    throw new Error("INVALID_YEAR");
  }

  return { thang, nam };
};

export const baocaonhansuValidation = {
  validateYear,
  validatePeriod,
};
