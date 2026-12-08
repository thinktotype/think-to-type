import { useParams } from "react-router-dom";
import { ArcadeGameRunner, getArcadeGameBySlug } from "@/modules/arcade";
import { NotFoundPage } from "./NotFoundPage";

export function ArcadeGamePage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const game = getArcadeGameBySlug(slug);
  if (!game) return <NotFoundPage />;
  return <ArcadeGameRunner slug={game.slug} />;
}
