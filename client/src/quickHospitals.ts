export type QuickHospital = {
  name: string;
  address: string;
  phone: string;
  area: string;
};

// Imported from the attached hospital_directory.c file. These are a separate
// quick-reference list and are not counted among the verified in-hospital
// blood-bank records unless independently verified in the main directory.
export const quickHospitals: QuickHospital[] = [
  { name: "MGM Healthcare", address: "No 126, Nelson Manickam Rd, Aminjikarai, Chennai 600029", phone: "+91 44 4524 2407", area: "Aminjikarai" },
  { name: "Dr. Mehta's Hospitals", address: "No.2/1,2,3, Mc Nichols Road 3rd Ln, Chetpet, Chennai 600031", phone: "+91 44 4227 1001", area: "Chetpet" },
  { name: "SIMS Hospitals", address: "Jawaharlal Nehru Road, next to Vadapalani, Chennai 600026", phone: "+91 44 2000 2001", area: "Vadapalani" },
  { name: "Kauvery Hospital Chennai", address: "23/1, Arcot Rd, Vadapalani, Chennai 600026", phone: "+91 44 4000 6000", area: "Vadapalani" },
  { name: "Vinita Hospital", address: "No.70, Josier St, Nungambakkam, Chennai 600034", phone: "+91 72990 78999", area: "Nungambakkam" },
  { name: "Lifeline Multispeciality Hospitals", address: "47/3, New Avadi Rd, Kilpauk, Chennai 600010", phone: "+91 96772 22333", area: "Kilpauk" },
  { name: "VS Hospitals", address: "815/306, Poonamallee High Rd, Kilpauk, Chennai 600010", phone: "+91 44 4600 8000", area: "Kilpauk" },
  { name: "Tulips Multispeciality Hospital", address: "13, OMR - ECR Link Rd, Sholinganallur, Chennai 600119", phone: "+91 44 4508 6262", area: "Sholinganallur" },
  { name: "CTS Speciality Hospital", address: "No:2, Plot 4047, 4th Main Rd, Anna Nagar, Chennai 600040", phone: "+91 44 4633 0000", area: "Anna Nagar" },
  { name: "Oxymed Multi Speciality Hospital", address: "710/464, Anna Salai, Nandanam, Chennai 600035", phone: "+91 98414 51611", area: "Nandanam" },
];
