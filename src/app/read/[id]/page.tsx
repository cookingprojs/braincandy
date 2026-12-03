import { notFound } from "next/navigation";
import { Reader } from "@/components/reader/Reader";
import { getCatalogBook } from "@/lib/catalog/store";
import { forChildren } from "@/lib/recommend/children";

export const dynamic = "force-dynamic";

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getCatalogBook(decodeURIComponent(id));
  if (!book || book.status === "rejected") notFound();
  return (
    <Reader
      bookId={book.id}
      title={book.title.split(/[;:]/)[0]!.trim()}
      author={book.author}
      kids={forChildren(book)}
    />
  );
}
