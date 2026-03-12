import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { signout } from '@/app/login/actions';

export default async function AuthButton() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">
          Dashboard
        </Link>
        <span className="text-sm text-gray-500">
          {user.user_metadata?.username || user.email}
        </span>
        <form action={signout}>
          <button className="text-sm font-semibold bg-red-600/20 text-red-400 hover:bg-red-600/40 hover:text-red-300 px-4 py-2 rounded-lg transition-colors">
            Sign Out
          </button>
        </form>
      </div>
    );
  }

  return (
    <Link href="/login" className="text-sm font-semibold bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg transition-colors">
      Sign In
    </Link>
  );
}
