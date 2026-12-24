import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { CommunityError, createCommunity, listMyCommunities, slugFor } from '@/lib/communities-db';

export const dynamic = 'force-dynamic';
const CAPS = [100, 250, 500] as const;

// Communities the signed-in user has joined. Guests see an empty list.
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ communities: [], signedIn: false });
  return NextResponse.json({ communities: await listMyCommunities(user.id), signedIn: true });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Sign in to create a community' }, { status: 401 });

  let body: { name?: unknown; description?: unknown; cap?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 200) : '';
  const cap = Number(body.cap);

  if (name.length < 3 || name.length > 24) return NextResponse.json({ error: 'Name must be 3 to 24 characters.' }, { status: 400 });
  if (!(CAPS as readonly number[]).includes(cap)) return NextResponse.json({ error: 'Choose a member cap of 100, 250 or 500.' }, { status: 400 });
  const slug = slugFor(name);
  if (slug.length < 3) return NextResponse.json({ error: 'Use letters or numbers in the name.' }, { status: 400 });

  try {
    const id = await createCommunity(user.id, { name, description: description || 'New community.', cap, slug });
    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    if (err instanceof CommunityError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}
