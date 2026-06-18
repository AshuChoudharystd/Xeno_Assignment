export const validatePhone = (phone) => {
  if (!phone || phone.toString().trim() === "") {
    return {
      isValid: false,
      country: null,
      reason: "Phone number is missing.",
    };
  }

  const cleanedPhone = phone.toString().trim();

  // India: Exactly 10 digits
  const indiaRegex = /^\d{10}$/;

  // Singapore: Exactly 8 digits
  const singaporeRegex = /^\d{8}$/;

  if (indiaRegex.test(cleanedPhone)) {
    return {
      isValid: true,
      country: "India",
      reason: null,
    };
  }

  if (singaporeRegex.test(cleanedPhone)) {
    return {
      isValid: true,
      country: "Singapore",
      reason: null,
    };
  }

  return {
    isValid: false,
    country: null,
    reason: "Invalid phone number format.",
  };
};
