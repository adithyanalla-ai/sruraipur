export const indianStates = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry",
];

export const qualifications = [
  "Studying in Class 12 (Intermediate)",
  "Passed Class 12 – Science (PCM)",
  "Passed Class 12 – Science (PCB)",
  "Passed Class 12 – Commerce",
  "Passed Class 12 – Arts / Humanities",
  "Diploma",
  "Graduate (Bachelor's degree)",
  "Postgraduate (Master's degree)",
  "Other",
];

export const admissionYears = ["2027", "2026"];

/**
 * Consent wording. It names the organisation that receives the enquiry and the service used to deliver it.
 * If the page is operated by an admissions partner, set NEXT_PUBLIC_OPERATOR_NAME and it is named here too.
 * Change the wording => bump `consentVersion` so every lead records which text the student saw.
 */
const operatorName = process.env.NEXT_PUBLIC_OPERATOR_NAME || "";
export const consentText =
  `I agree that Shri Rawatpura Sarkar University, Raipur${operatorName ? `, and ${operatorName}, its authorised admissions partner,` : ""} and its admission counsellors may contact me by call, SMS and WhatsApp on the number provided about this enquiry. My details are sent securely through Formspree, the form service used by this page, to the admissions team. If I am under 18, my parent or guardian knows about and agrees to this enquiry.`;

export const consentVersion = "2026-12-v2";

export const preferredLanguageOptions = ["English", "Hindi", "Other"];
