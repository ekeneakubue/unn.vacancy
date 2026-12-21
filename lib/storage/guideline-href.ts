const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isVacancySlug(slug: string) {
  return SLUG.test(slug);
}

export function vacancyGuidelineHref(slug: string) {
  return `/vacancies/${slug}/guidelines`;
}

export function isGuidelinePdfHref(href: string) {
  return /^\/vacancies\/[a-z0-9]+(?:-[a-z0-9]+)*\/guidelines$/.test(href);
}
