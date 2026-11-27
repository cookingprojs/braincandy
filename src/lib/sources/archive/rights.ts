/**
 * In the USA, published works enter the public domain on January 1 of the 96th year after
 * publication. In 2026 that covers everything published in 1930 or earlier.
 */
export function latestPublicDomainYear(now: Date = new Date()): number {
  return now.getUTCFullYear() - 96;
}

/**
 * The Internet Archive's own determination for books scanned from libraries. Uploader-set
 * licence fields are not trusted, because anyone can set them.
 */
export const ARCHIVE_PUBLIC_DOMAIN_STATUS = "NOT_IN_COPYRIGHT";
