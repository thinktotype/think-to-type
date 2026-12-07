import { notFound } from "next/navigation";
import { ARCADE_GAMES, ArcadeGameRunner, getArcadeGameBySlug } from "@/modules/arcade";

export function generateStaticParams() {
  return ARCADE_GAMES.map((game) => ({ slug: game.slug }));
}

export default async function ArcadeGamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getArcadeGameBySlug(slug);
  if (!game) notFound();
  return <ArcadeGameRunner slug={game.slug} />;
}
