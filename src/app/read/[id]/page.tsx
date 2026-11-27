import { notFound } from "next/navigation";
import { ScrollReader } from "@/components/reader/ScrollReader";
import { getCatalogBook } from "@/lib/catalog/store";

export const dynamic = "force-dynamic";

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getCatalogBook(decodeURIComponent(id));
  if (!book || book.status === "rejected") notFound();
  return <ScrollReader bookId={book.id} title={book.title.split(/[;:]/)[0]!.trim()} author={book.author} />;
}
