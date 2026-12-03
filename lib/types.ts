export type Watch = { label: string; query?: string; url?: string }; // a YouTube search, or a direct link
export type Exercise = { title: string; instructions: string; tasks: string[] };
export type ExerciseWork = { checked: number[]; submission: string };
export type Lesson = {
  id: string; title: string; duration: string; videoUrl?: string; free?: boolean;
  section?: string; objectives?: string[];             // public: shown in the syllabus
  notes?: string; watch?: Watch[]; exercise?: Exercise; // enrolled students only (served by the API)
};
export type Module = { id: string; title: string; lessons: Lesson[] };
export type Course = {
  id: string; slug: string; title: string; tagline: string; description: string;
  category: string; level: 'Beginner' | 'Intermediate' | 'Advanced';
  price: number; duration: string; rating: number; reviews: number; students: number;
  type: 'main' | 'bonus'; bonusUrl?: string; instructor: string;
  learn: string[]; requirements: string[]; modules: Module[];
};
export type User = { id: string; name: string; email: string; role: 'student' | 'admin'; emailVerified: boolean;
  needsEmailVerification?: boolean;                 // only true when the API has email confirmation switched on
  status?: 'pending' | 'approved' | 'rejected';     // pending = waiting for the admin to confirm payment
  rejectionReason?: string;
};
export type PaymentRecord = {
  id: string; courseSlug: string; amount: number; date: string; status: 'success' | 'failed'; reference: string;
};
