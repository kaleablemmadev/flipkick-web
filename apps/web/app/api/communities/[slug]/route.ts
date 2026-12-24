import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { getCommunity } from '@/lib/communities-db';

export const dynamic = 'force-dynamic';

// Public view of a community, with the viewer's own wallet and rank when signed in.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await currentUser();
  const community = await getCommunity(slug, user?.id ?? null);
  if (!community) return NextResponse.json({ error: 'Community not found' }, { status: 404 });
  return NextResponse.json({ community, signedIn: Boolean(user) });
}
