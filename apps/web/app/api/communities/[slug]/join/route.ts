import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { CommunityError, getCommunity, joinCommunity } from '@/lib/communities-db';

export const dynamic = 'force-dynamic';

export async function POST(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Sign in to join a community' }, { status: 401 });
  try {
    await joinCommunity(user.id, slug);
    return NextResponse.json({ community: await getCommunity(slug, user.id) });
  } catch (err) {
    if (err instanceof CommunityError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}
