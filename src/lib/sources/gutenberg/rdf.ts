import { fetchText } from "../http";
import { MIRROR } from "./catalog";

/** The parts of a book's official RDF record that BrainCandy uses. */
export interface RightsRecord {
  publicDomainUsa: boolean;
  downloads: number;
  summary: string;
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function tag(xml: string, name: string): string {
  return new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(xml)?.[1] ?? "";
}

export function parseRightsRecord(xml: string): RightsRecord {
  return {
    publicDomainUsa: /public domain in the usa/i.test(tag(xml, "dcterms:rights")),
    downloads: Number(tag(xml, "pgterms:downloads")) || 0,
    summary: decodeXml(tag(xml, "pgterms:marc520")).trim(),
  };
}

export async function fetchRightsRecord(ebookNumber: number): Promise<RightsRecord> {
  return parseRightsRecord(await fetchText(`${MIRROR}/${ebookNumber}/pg${ebookNumber}.rdf`));
}
