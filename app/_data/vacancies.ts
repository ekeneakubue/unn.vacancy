export type Vacancy = {
  slug: string;
  title: string;
  reference: string;
  category: string;
  summary: string;
  salary?: string;
  tenure?: string;
  /** Free-text closing date shown to applicants, e.g. "Six weeks from publication". */
  closes: string;
  requirements: string[];
  guidelinesHref: string;
  guidelinesName?: string;
  applyHref: string;
};

// Add new vacancies here. The vacancies page, filters and counts update automatically.
export const vacancies: Vacancy[] = [
  {
    slug: "university-librarian",
    title: "University Librarian",
    reference: "UNP/SSR.37/4/LIB",
    category: "Academic Staff",
    summary:
      "Lead the University Library and drive its collections, services and digital transformation.",
    salary: "CONUAS 7",
    tenure: "Single term of five years",
    closes: "Six weeks from the date of publication",
    requirements: [
      "Ph.D. in Library and Information Science",
      "Valid LRCN membership",
      "At least 15 years of University Library experience",
    ],
    guidelinesHref: "/vacancies/university-librarian/guidelines",
    applyHref: "/apply",
  },
];
