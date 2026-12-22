import { lgasForState } from "./nigerian-lgas";

export type FormValues = {
  qualifications: QualificationEntry[];
  experiences: ExperienceEntry[];
  institutions: InstitutionEntry[];
  achievements: AchievementEntry[];
  communityServices: CommunityEntry[];
  honours: HonourEntry[];
  employment: EmploymentEntry[];
  presentEmployment: PresentEmployment;
  associations: AssociationEntry[];
  extracurricular: ExtracurricularEntry[];
  certificates: CertificateEntry[];
  declaration?: boolean;
  [key: string]: unknown;
};

export type QualificationEntry = { qualification: string; grade: string; year: string };
export type ExperienceEntry = { role: string; organisation: string; period: string };
export type InstitutionEntry = { institution: string; programme: string; period: string };
export type AchievementEntry = { achievement: string; body: string; year: string };
export type CommunityEntry = { service: string; organisation: string; period: string };
export type HonourEntry = { award: string; body: string; year: string };

export type EmploymentEntry = { employer: string; post: string; date: string };
export type PresentEmployment = { employer: string; post: string; salary: string };
export type AssociationEntry = { association: string; membershipNumber: string; year: string };
export type ExtracurricularEntry = { activity: string; organisation: string; period: string };
export type StoredDraftFile = {
  name: string;
  key: string;
  size: number;
  contentType: string;
};
export type CertificateEntry = { name: string; file: File | null; stored?: StoredDraftFile | null };

export type Errors = Record<string, string>;

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "date" | "number" | "textarea" | "select";
  placeholder?: string;
  hint?: string;
  required?: boolean;
  options?: string[];
  min?: number;
  max?: number;
  disabled?: boolean;
};

type Step = {
  title: string;
  description: string;
  kind?: "verify" | "details" | "education" | "employment" | "documents" | "referees" | "review";
  fields?: Field[];
};

const nationalities = [
  "Nigeria",
  "Benin",
  "Cameroon",
  "Canada",
  "China",
  "Côte d'Ivoire",
  "Egypt",
  "France",
  "Gambia",
  "Germany",
  "Ghana",
  "India",
  "Ireland",
  "Italy",
  "Kenya",
  "Liberia",
  "Niger",
  "Senegal",
  "Sierra Leone",
  "South Africa",
  "Togo",
  "United Kingdom",
  "United States",
  "Other",
];

const nigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "Federal Capital Territory",
];

const PDF = ["application/pdf"];
const PDF_IMAGE = ["application/pdf", "image/jpeg", "image/png"];

export type DocumentSpec = {
  name: string;
  label: string;
  formats: string;
  accept: string[];
  maxMB: number;
  required: boolean;
  multiple?: boolean;
  note?: string;
  uploadStep?: "education" | "documents";
};

export const documents: DocumentSpec[] = [
  {
    name: "docApplicationLetter",
    label: "Application Letter Upload",
    formats: "PDF",
    accept: PDF,
    maxMB: 2,
    required: true,
  },
  {
    name: "docPublications",
    label: "List of publications with relevant details",
    formats: "PDF",
    accept: PDF,
    maxMB: 5,
    required: true,
    note: "Arrange the list in chronological order.",
    uploadStep: "education",
  },
  {
    name: "docCertificate",
    label: "Certificates Upload",
    formats: "PDF, JPG, PNG",
    accept: PDF_IMAGE,
    maxMB: 2,
    required: true,
    multiple: true,
    note: "Upload All Certificates Claimed Here",
  },
  {
    name: "docVision",
    label: "Vision and Mission Statement Upload",
    formats: "PDF",
    accept: PDF,
    maxMB: 2,
    required: true,
    note: "Not more than 2 pages.",
  },
  {
    name: "docNysc",
    label: "NYSC Discharge Certificate or Evidence of Exception Upload",
    formats: "PDF, JPG, PNG",
    accept: PDF_IMAGE,
    maxMB: 2,
    required: true,
  },
];

export const refereeFields = (number: number): Field[] => [
  { name: `referee${number}Name`, label: "Full Name", required: true },
  { name: `referee${number}Address`, label: "Address", type: "textarea", required: true },
  { name: `referee${number}Email`, label: "Email", type: "email", required: true },
  { name: `referee${number}Phone`, label: "Phone Number", type: "tel", required: true },
];

export const steps: Step[] = [
  {
    title: "Instructions & email verification",
    description: "Read the instructions, then verify the email address that will receive every update.",
    kind: "verify",
  },
  {
    title: "Your details",
    description: "Enter your personal details. The email address from the first step is used for every update.",
    kind: "details",
    fields: [
      { name: "surname", label: "Surname", required: true },
      { name: "firstName", label: "First name", required: true },
      { name: "otherNames", label: "Other names" },
      { name: "dateOfBirth", label: "Date of birth", type: "date", hint: "You must not be more than 65 years old on 5 April 2027.", required: true },
      { name: "placeOfBirth", label: "Place of birth", required: true },
      { name: "maritalStatus", label: "Marital status", type: "select", options: ["Single", "Married", "Divorced", "Widowed"], required: true },
      { name: "nationality", label: "Select nationality", type: "select", options: nationalities, required: true },
      { name: "homeAddress", label: "Permanent home address", type: "textarea", required: true },
      { name: "postalAddress", label: "Current postal address", type: "textarea", required: true },
      { name: "email", label: "Email address", type: "email", hint: "To use a different address, return to the first step and verify it.", required: true, disabled: true },
      { name: "phone", label: "Phone number", type: "tel", placeholder: "+234…", required: true },
      { name: "childCount", label: "Number of children", type: "number", min: 0, max: 15, placeholder: "0", required: true },
      { name: "stateOfOrigin", label: "State of origin", type: "select", options: nigerianStates, required: true },
      { name: "lga", label: "Local Government Area", type: "select", required: true },
      { name: "nin", label: "National Identification Number (NIN)", hint: "11 digits.", required: true },
      { name: "altPhone", label: "Alternative telephone number", type: "tel" },
    ],
  },
  {
    title: "Educational Qualifications/Institutions Attended",
    description: "Enter your qualifications, experience, publications and related records.",
    kind: "education",
  },
  {
    title: "Employment History",
    description: "Previous and present employment, professional associations and extracurricular activities.",
    kind: "employment",
  },
  {
    title: "Referees",
    description: "Enter the details of your three referees.",
    kind: "referees",
  },
  {
    title: "Document uploads",
    description: "Upload your application letter, all certificates claimed, the vision and mission statement, and NYSC evidence.",
    kind: "documents",
  },
  {
    title: "Review & submit",
    description: "Check every section carefully. Submitted applications cannot be changed.",
    kind: "review",
  },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function applicantFullName(values: FormValues) {
  return [values.surname, values.firstName, values.otherNames]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");
}

export function childCountValue(values: FormValues) {
  const raw = String(values.childCount ?? "").trim();
  if (!raw) return 0;
  const count = Number(raw);
  return Number.isInteger(count) && count >= 0 ? count : -1;
}

export function childFields(values: FormValues): Field[] {
  const count = childCountValue(values);
  if (count < 1) return [];
  return Array.from({ length: Math.min(count, 15) }, (_, index) => {
    const number = index + 1;
    return [
      { name: `childName${number}`, label: `Name of child ${number}`, required: true },
      {
        name: `childGender${number}`,
        label: `Gender of child ${number}`,
        type: "select" as const,
        options: ["Male", "Female"],
        required: true,
      },
      {
        name: `childAge${number}`,
        label: `Age of child ${number}`,
        type: "number" as const,
        min: 0,
        max: 30,
        required: true,
      },
    ];
  }).flat();
}

export function validateStep(index: number, values: FormValues): Errors {
  const errors: Errors = {};
  const step = steps[index];
  const text = (name: string) => String(values[name] ?? "").trim();

  const fields = [
    ...(step.fields ?? []),
    ...(step.kind === "details" ? childFields(values) : []),
    ...(step.kind === "referees" ? [1, 2, 3].flatMap(refereeFields) : []),
  ];
  for (const field of fields) {
    if (field.required && !text(field.name)) errors[field.name] = `${field.label} is required.`;
    if (field.type === "email" && text(field.name) && !emailPattern.test(text(field.name))) {
      errors[field.name] = "Enter a valid email address.";
    }
  }

  if (step.kind === "verify") {
    if (!text("email")) errors.email = "Email address is required.";
    else if (!emailPattern.test(text("email"))) errors.email = "Enter a valid email address.";
    if (!values.emailVerified || String(values.verifiedEmail ?? "").trim().toLowerCase() !== text("email").toLowerCase()) {
      errors.verificationCode = "Verify your email address before continuing.";
    }
  }

  if (step.kind === "details") {
    if (text("nin") && !/^\d{11}$/.test(text("nin"))) errors.nin = "Your NIN must be 11 digits.";
    if (!text("stateOfOrigin")) errors.stateOfOrigin = "State of origin is required.";
    if (!text("lga")) {
      errors.lga = text("stateOfOrigin")
        ? "Local Government Area is required."
        : "Select a state of origin before choosing a local government area.";
    } else {
      const options = lgasForState(text("stateOfOrigin"));
      if (!text("stateOfOrigin")) errors.lga = "Select a state of origin before choosing a local government area.";
      else if (!options.includes(text("lga"))) errors.lga = "Select a local government area in the chosen state.";
    }
    if (text("dateOfBirth")) {
      const dob = new Date(text("dateOfBirth"));
      const limit = new Date(Date.UTC(1962, 3, 5));
      if (Number.isNaN(dob.getTime()) || dob > new Date()) errors.dateOfBirth = "Enter a valid date of birth.";
      else if (dob < limit) errors.dateOfBirth = "Candidates must not be more than 65 years old on 5 April 2027.";
    }
    const count = childCountValue(values);
    if (text("childCount") && (count < 0 || count > 15)) {
      errors.childCount = "Enter the number of children as a whole number from 0 to 15.";
    }
    for (const field of childFields(values)) {
      if (field.type !== "number") continue;
      const age = Number(text(field.name));
      if (text(field.name) && (!Number.isInteger(age) || age < 0 || age > 30)) {
        errors[field.name] = "Enter the child's age in years.";
      }
    }
  }

  if (step.kind === "education") {
    if (!listComplete(values.qualifications, ["qualification", "year"], true)) {
      errors.qualifications = "Complete the qualification and year for each entry.";
    }
    if (!listComplete(values.experiences, ["role", "organisation", "period"], true)) {
      errors.experiences = "Complete the post or role, institution or organisation, and period for each entry.";
    }
    const publications = documents.find((document) => document.name === "docPublications");
    const publicationFiles = (values.docPublications as File[] | undefined) ?? [];
    const storedPublications = ((values.storedDocuments as Record<string, { name: string }[]> | undefined) ?? {})
      .docPublications ?? [];
    if (publications?.required && publicationFiles.length === 0 && storedPublications.length === 0) {
      errors.docPublications = "Upload your list of publications with relevant details.";
    }
    if (!listComplete(values.institutions, ["institution", "programme", "period"], true)) {
      errors.institutions = "Complete the institution, programme and period for each entry.";
    }
    if (!listComplete(values.achievements, ["achievement", "body", "year"], false)) {
      errors.achievements = "Complete the achievement, awarding body and year for each entry.";
    }
    if (!listComplete(values.communityServices, ["service", "organisation", "period"], false)) {
      errors.communityServices = "Complete the service rendered, organisation or community, and period for each entry.";
    }
    if (!listComplete(values.honours, ["award", "body", "year"], false)) {
      errors.honours = "Complete the honour or award, awarding body and year for each entry.";
    }
  }

  if (step.kind === "employment") {
    if (!hasCompleteRow(values.employment, ["employer", "post", "date"])) {
      errors.employment = "Employment history is required.";
    } else if (!listComplete(values.employment, ["employer", "post", "date"], false)) {
      errors.employment = "Complete the previous employer, post held and date for each employment row you enter.";
    }
    const present = values.presentEmployment ?? { employer: "", post: "", salary: "" };
    if (!present.employer.trim() || !present.post.trim() || !present.salary.trim()) {
      errors.presentEmployment = "Present employment is required.";
    }
    if (!listComplete(values.associations, ["association", "membershipNumber", "year"], true)) {
      errors.associations = "Complete the association, membership number and year for each entry.";
    }
    if (!listComplete(values.extracurricular, ["activity", "organisation", "period"], false)) {
      errors.extracurricular = "Complete the activity, organisation and period for each entry.";
    }
  }

  if (step.kind === "documents") {
    const certificates = values.certificates ?? [];
    if (certificates.length === 0 || certificates.some((entry) => !entry.name.trim() || (!entry.file && !entry.stored))) {
      errors.certificates = "Enter the certificate name and upload the file for each certificate.";
    }
    const stored = (values.storedDocuments as Record<string, { name: string }[]> | undefined) ?? {};
    for (const document of documents.filter((item) => item.uploadStep !== "education" && item.name !== "docCertificate")) {
      const files = (values[document.name] as File[] | undefined) ?? [];
      if (document.required && files.length === 0 && (stored[document.name] ?? []).length === 0) {
        errors[document.name] =
          document.name === "docApplicationLetter"
            ? "Upload your application letter."
            : document.name === "docVision"
              ? "Upload your vision and mission statement."
              : document.name === "docNysc"
                ? "Upload your NYSC discharge certificate or evidence of exception."
                : `Upload your ${document.label.toLowerCase()}.`;
      }
    }
  }

  if (step.kind === "referees") {
    const emails = [1, 2, 3].map((n) => text(`referee${n}Email`).toLowerCase());
    if (emails.includes(text("email").toLowerCase())) errors.referees = "You cannot nominate yourself as a referee.";
    const duplicate = emails.find((email, i) => email && emails.indexOf(email) !== i);
    for (const n of [1, 2, 3]) {
      if (duplicate && emails[n - 1] === duplicate) errors[`referee${n}Email`] = "Each referee must have a different email address.";
    }
    const applicantEmail = [1, 2, 3].find((n) => emails[n - 1] && emails[n - 1] === text("email").toLowerCase());
    if (applicantEmail) errors[`referee${applicantEmail}Email`] = "You cannot nominate yourself as a referee.";
  }

  if (step.kind === "review" && !values.declaration) {
    errors.declaration = "You must accept the declaration to submit.";
  }

  return errors;
}

type SummaryRow = { label: string; value: (values: FormValues) => string };

const textRow = (label: string, name: string): SummaryRow => ({
  label,
  value: (values) => String(values[name] ?? "").trim() || "—",
});

const filesRow = (label: string, name: string): SummaryRow => ({
  label,
  value: (values) => {
    const selected = ((values[name] as File[] | undefined) ?? []).map((file) => file.name);
    const stored = (((values.storedDocuments as Record<string, { name: string }[]> | undefined) ?? {})[name] ?? []).map(
      (file) => file.name,
    );
    return [...stored, ...selected].join(", ") || "—";
  },
});

function listComplete<T extends Record<string, string>>(entries: T[] | undefined, keys: (keyof T)[], required: boolean) {
  const rows = entries ?? [];
  if (required && rows.length === 0) return false;
  return rows.every((entry) => {
    const filled = keys.map((key) => String(entry[key] ?? "").trim());
    if (!required && filled.every((value) => !value)) return true;
    return filled.every(Boolean);
  });
}

function hasCompleteRow<T extends Record<string, string>>(entries: T[] | undefined, keys: (keyof T)[]) {
  return (entries ?? []).some((entry) => keys.every((key) => String(entry[key] ?? "").trim()));
}

function listSummary<T extends Record<string, string>>(entries: T[] | undefined, format: (entry: T) => string) {
  const rows = (entries ?? []).map(format).filter((line) => line.replace(/[,\s—()-]/g, ""));
  return rows.join("\n") || "—";
}

export function qualificationSummary(entry: { qualification: string; grade: string; year: string }) {
  const grade = entry.grade.trim();
  return grade ? `${entry.qualification}, ${grade} (${entry.year})` : `${entry.qualification} (${entry.year})`;
}

export const summaryGroups: { title: string; step: number; rows: SummaryRow[] }[] = [
  {
    title: "Instructions & email verification",
    step: 0,
    rows: [
      textRow("Email", "email"),
      {
        label: "Email verification",
        value: (values) => (values.emailVerified ? "Verified" : "Not verified"),
      },
    ],
  },
  {
    title: "Your details",
    step: 1,
    rows: [
      { label: "Full names", value: (values) => applicantFullName(values) || "—" },
      textRow("Date of birth", "dateOfBirth"),
      textRow("Place of birth", "placeOfBirth"),
      textRow("Marital status", "maritalStatus"),
      textRow("Nationality", "nationality"),
      textRow("Permanent home address", "homeAddress"),
      textRow("Current postal address", "postalAddress"),
      textRow("Email", "email"),
      textRow("Phone number", "phone"),
      {
        label: "Children",
        value: (values) => {
          const count = childCountValue(values);
          if (count < 1) return "None";
          const children = Array.from({ length: Math.min(count, 15) }, (_, index) => {
            const number = index + 1;
            const name = String(values[`childName${number}`] ?? "").trim() || "—";
            const gender = String(values[`childGender${number}`] ?? "").trim() || "—";
            const age = String(values[`childAge${number}`] ?? "").trim() || "—";
            return `Child ${number}: ${name}, ${gender}, age ${age}`;
          }).join("\n");
          return `${count}\n${children}`;
        },
      },
      textRow("NIN", "nin"),
    ],
  },
  {
    title: "Educational Qualifications/Institutions Attended",
    step: 2,
    rows: [
      {
        label: "Qualifications",
        value: (v) => listSummary(v.qualifications, qualificationSummary),
      },
      {
        label: "Academic and administrative experience",
        value: (v) => listSummary(v.experiences, (e) => `${e.role}, ${e.organisation} (${e.period})`),
      },
      filesRow("List of publications", "docPublications"),
      {
        label: "Educational institutions attended",
        value: (v) => listSummary(v.institutions, (e) => `${e.institution}, ${e.programme} (${e.period})`),
      },
      {
        label: "Professional and academic achievements",
        value: (v) => listSummary(v.achievements, (e) => `${e.achievement}, ${e.body} (${e.year})`),
      },
      {
        label: "Community services rendered",
        value: (v) => listSummary(v.communityServices, (e) => `${e.service}, ${e.organisation} (${e.period})`),
      },
      {
        label: "National and international honours and awards",
        value: (v) => listSummary(v.honours, (e) => `${e.award}, ${e.body} (${e.year})`),
      },
    ],
  },
  {
    title: "Employment History",
    step: 3,
    rows: [
      {
        label: "Employment history",
        value: (v) => listSummary(v.employment, (e) => `${e.employer}, ${e.post} (${e.date})`),
      },
      {
        label: "Present employment",
        value: (v) => {
          const present = v.presentEmployment;
          if (!present?.employer && !present?.post && !present?.salary) return "—";
          return `${present.employer || "—"}, ${present.post || "—"}, ${present.salary || "—"}`;
        },
      },
      {
        label: "Professional associations",
        value: (v) => listSummary(v.associations, (e) => `${e.association}, ${e.membershipNumber} (${e.year})`),
      },
      {
        label: "Extracurricular activities",
        value: (v) => listSummary(v.extracurricular, (e) => `${e.activity}, ${e.organisation} (${e.period})`),
      },
    ],
  },
  {
    title: "Referees",
    step: 4,
    rows: [1, 2, 3].map((n) => ({
      label: `Referee ${n}`,
      value: (v: FormValues) =>
        [
          String(v[`referee${n}Name`] ?? "").trim() || "—",
          String(v[`referee${n}Address`] ?? "").trim() || "—",
          String(v[`referee${n}Email`] ?? "").trim() || "—",
          String(v[`referee${n}Phone`] ?? "").trim() || "—",
        ].join("\n"),
    })),
  },
  {
    title: "Documents",
    step: 5,
    rows: [
      filesRow("Application letter", "docApplicationLetter"),
      {
        label: "Certificates",
        value: (v) =>
          (v.certificates ?? [])
            .map((entry) => `${entry.name.trim() || "—"}: ${entry.file?.name ?? entry.stored?.name ?? "—"}`)
            .join("\n") || "—",
      },
      filesRow("Vision and mission statement", "docVision"),
      filesRow("NYSC discharge certificate or evidence of exception", "docNysc"),
    ],
  },
];
