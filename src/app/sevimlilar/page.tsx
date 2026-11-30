import type { Metadata } from "next";

import { PageHeader } from "@/components/ui";

import { FavoritesList } from "./FavoritesList";

export const metadata: Metadata = {
  title: "Sevimlilar",
  robots: { index: false },
};

export default function FavoritesPage() {
  return (
    <div className="container-page py-6 sm:py-10">
      <PageHeader title="Sevimlilar" lead="Saqlangan e’lonlar shu qurilmadagi brauzerda turadi." className="!mb-4 sm:!mb-5" />
      <FavoritesList />
    </div>
  );
}
