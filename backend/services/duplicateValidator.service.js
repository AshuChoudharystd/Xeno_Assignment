export const validateDuplicate = (row, seenRows) => {
  const normalizedRow = Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,

      typeof value === "string" ? value.trim() : value,
    ]),
  );

  const rowKey = JSON.stringify(normalizedRow);

  if (seenRows.has(rowKey)) {
    return {
      isDuplicate: true,

      reason: "Duplicate record found.",
    };
  }

  seenRows.add(rowKey);

  return {
    isDuplicate: false,

    reason: null,
  };
};
