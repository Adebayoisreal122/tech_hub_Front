export type Lesson = { id: string; title: string; duration: string; videoUrl?: string; free?: boolean };
export type Module = { id: string; title: string; lessons: Lesson[] };
export type Course = {
  id: string; slug: string; title: string; tagline: string; description: string;
  category: string; level: 'Beginner' | 'Intermediate' | 'Advanced';
  price: number; duration: string; rating: number; reviews: number; students: number;
  type: 'main' | 'bonus'; bonusUrl?: string; instructor: string;
  learn: string[]; requirements: string[]; modules: Module[];
};
export type User = { id: string; name: string; email: string; role: 'student' | 'admin'; emailVerified: boolean };
export type PaymentRecord = {
  id: string; courseSlug: string; amount: number; date: string; status: 'success' | 'failed'; reference: string;
};
