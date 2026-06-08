import { redirect } from 'next/navigation';

export default function Home() {
  // The dashboard layout guard will bounce to /login when not authenticated.
  redirect('/dashboard');
}
