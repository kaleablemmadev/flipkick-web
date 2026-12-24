import type { Metadata } from 'next';
import AccountForm from '@/components/AccountForm';

export const metadata: Metadata = { title: 'Account' };

export default function AccountPage() {
  return (
    <section className="account">
      <p className="eyebrow">Your account</p>
      <h1>Save your squad everywhere</h1>
      <p className="muted">Sign in to keep your squad and lineup across devices. Guest progress moves into your account.</p>
      <AccountForm />
    </section>
  );
}
