export interface BarberCardData {
  id: string;
  shareSlug: string;
  fullName: string;
  profilePhoto: string | null;
  city: string;
  district: string;
  tags: string[];
  isHomeBased: boolean;
  avgRating: number;
  reviewCount: number;
  favoritesCount: number;
  isNew: boolean;
}
