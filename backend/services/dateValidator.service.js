export const validateDate = (date) => {

    // Check for empty or null values
    if (!date || date.toString().trim() === "") {
        return {
            isValid: false,
            reason: "Date is missing."
        };
    }

    const cleanedDate = date.toString().trim();

    // Accept only YYYY-MM-DD
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (!dateRegex.test(cleanedDate)) {
        return {
            isValid: false,
            reason: "Date must be in YYYY-MM-DD format."
        };
    }

    // Parse the date
    const parsedDate = new Date(cleanedDate);

    // Check if JavaScript considers it valid
    if (isNaN(parsedDate.getTime())) {
        return {
            isValid: false,
            reason: "Invalid calendar date."
        };
    }

    // Prevent dates like 2025-02-31 from passing
    const [year, month, day] = cleanedDate.split("-").map(Number);

    if (
        parsedDate.getUTCFullYear() !== year ||
        parsedDate.getUTCMonth() + 1 !== month ||
        parsedDate.getUTCDate() !== day
    ) {
        return {
            isValid: false,
            reason: "Invalid calendar date."
        };
    }

    return {
        isValid: true,
        reason: null
    };
};