/** One record, exactly as it appears in a province JSON file. */
export interface ProjectRecord {
  id: number
  basin: string
  subBasin: string
  river: string
  riverAsGiven: string
  project: string
  mw: number
  category: string
  province: string
  districts: string[]
  localLevel: string
  flags: string
  /** Only on projects matched to a DoED survey licence list. Missing means "not known", not "none". */
  surveyLicense?: SurveyLicense
  /** Only where a source names the company. Missing means "not found yet", not "none". */
  company?: Company
}

/** The company behind a project, with the name copied as the source prints it. */
export interface Company {
  name: string
  /** "Applicant" for Application categories, "Developer" otherwise. */
  role: string
  /** Link to where the name was found. */
  source: string
}

/** A DoED survey licence, copied as written. Dates are Bikram Sambat (BS), e.g. "2082-03-16". */
export interface SurveyLicense {
  number: string
  issued: string
  validUntil: string
  promoter: string
}

export interface Project extends ProjectRecord {
  /** Unique across files. `id` alone is not: every province file may start at 1. */
  key: string
  /** File the record came from, e.g. "koshi-projects.json". */
  file: string
  /**
   * The province named at the top of that file: the map's first level.
   * Not the record's own `province`, which can name two, e.g. "Koshi; Bagmati".
   */
  fileProvince: string
}

export interface ProvinceData {
  file: string
  province: string
  source: string
  projects: Project[]
  /** Records that could not be used, described for the on-screen warning. */
  problems: string[]
}
