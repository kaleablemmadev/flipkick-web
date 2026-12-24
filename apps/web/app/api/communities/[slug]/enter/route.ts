import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { CommunityError, enterSeason, getCommunity } from '@/lib/communities-db';

export const dynamic = 'force-dynamic';

export async function POST(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Sign in to enter a season' }, { status: 401 });
  try {
    await enterSeason(user.id, slug);
    return NextResponse.json({ community: await getCommunity(slug, user.id) });
  } catch (err) {
    if (err instanceof CommunityError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}
