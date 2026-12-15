/**
 * Where the River Basin Atlas itself is served from (public/atlas/), so readers can check
 * every figure on the atlas page it came from.
 */

/** The whole atlas, as supplied. About 36 MB, so it is only ever opened by a link. */
export const ATLAS_PDF = 'atlas/river-basin-atlas-of-nepal.pdf'

/**
 * The atlas's printed page numbers run 8 behind the PDF's own (cover and front matter
 * are unnumbered). Printed page 25 is PDF page 33.
 */
export const PDF_PAGE_OFFSET = 8

/** Pictures of single pages, made from the PDF: public/atlas/pages/page-<printed number>.webp. */
export const pageImage = (printed: number) => `atlas/pages/page-${printed}.webp`

/** Size of every page picture, so the page keeps its place while the picture loads. */
export const PAGE_IMAGE_SIZE = { width: 2381, height: 1683 }

/** Opens the PDF at a printed page, in browsers whose PDF viewer reads #page. */
export const pdfAt = (printed: number) => `${ATLAS_PDF}#page=${printed + PDF_PAGE_OFFSET}`
