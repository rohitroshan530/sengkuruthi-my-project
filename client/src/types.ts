export type Hospital = {
  id: string;
  name: string;
  address: string;
  area: string;
  pincode: string;
  type: string;
  category: "Government" | "Private / Trust";
  bloodBankName: string;
  inHospital: string;
  bloodGroups: string;
  components: string;
  bloodBankPhone: string;
  emergencyPhone: string;
  twentyFourSeven: string;
  donation: string;
  request: string;
  website: string;
  maps: string;
  sources: string[];
  lastVerified: string;
};

export const FIELD_LABELS: Array<[keyof Hospital, string]> = [
  ["address", "Full hospital address"],
  ["area", "Area / locality"],
  ["pincode", "Pincode"],
  ["type", "Hospital type"],
  ["bloodBankName", "Blood bank / centre name"],
  ["inHospital", "In-hospital location"],
  ["bloodGroups", "Blood groups available"],
  ["components", "Blood components"],
  ["bloodBankPhone", "Blood-bank phone"],
  ["emergencyPhone", "Emergency phone"],
  ["twentyFourSeven", "24×7 availability"],
  ["donation", "Donation facility"],
  ["request", "Blood request facility"],
];

export const isVerifiedYes = (value: string | string[]) => /^(yes|verified|24x7|24×7)/i.test(Array.isArray(value) ? value.join(" ") : value.trim());
export const isNotVerified = (value: string | string[]) => /^not verified/i.test(Array.isArray(value) ? value.join(" ") : value.trim());
