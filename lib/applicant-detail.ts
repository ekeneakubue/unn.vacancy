export type ApplicantDocumentItem = {
  id: string;
  kind: "APPLICATION_LETTER" | "PUBLICATIONS" | "CERTIFICATE" | "VISION_STATEMENT" | "NYSC_CERTIFICATE";
  label: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
};

export type ApplicantRefereeItem = {
  number: number;
  name: string;
  address: string;
  email: string;
  phone: string;
  report: {
    character: string;
    academicRecords: string;
    administrativeAbilities: string;
    generalComment: string;
    submittedAt: string;
  } | null;
};

export type ApplicantDetail = {
  id: string;
  reference: string;
  vacancyTitle: string;
  vacancyReference: string;
  stage: string;
  submittedAt: string;
  surname: string;
  firstName: string;
  otherNames: string;
  fullName: string;
  dateOfBirth: string;
  placeOfBirth: string;
  maritalStatus: string;
  nationality: string;
  homeAddress: string;
  postalAddress: string;
  email: string;
  phone: string;
  altPhone: string;
  childCount: number;
  children: { name: string; gender: string; age: number }[];
  stateOfOrigin: string;
  lga: string;
  nin: string;
  qualifications: { qualification: string; grade: string; year: string }[];
  experiences: { role: string; organisation: string; period: string }[];
  institutions: { institution: string; programme: string; period: string }[];
  achievements: { achievement: string; body: string; year: string }[];
  communityServices: { service: string; organisation: string; period: string }[];
  honours: { award: string; body: string; year: string }[];
  employment: { employer: string; post: string; date: string }[];
  presentEmployer: string;
  presentPost: string;
  presentSalary: string;
  associations: { association: string; membershipNumber: string; year: string }[];
  extracurricular: { activity: string; organisation: string; period: string }[];
  declaration: boolean;
  referees: ApplicantRefereeItem[];
  documents: ApplicantDocumentItem[];
};

export const documentKindLabels: Record<ApplicantDocumentItem["kind"], string> = {
  APPLICATION_LETTER: "Application letter",
  PUBLICATIONS: "List of publications",
  CERTIFICATE: "Certificate",
  VISION_STATEMENT: "Vision and mission statement",
  NYSC_CERTIFICATE: "NYSC discharge certificate or evidence of exception",
};
