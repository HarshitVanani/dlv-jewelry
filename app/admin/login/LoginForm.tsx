'use client';

import { useActionState, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { login, type FormState } from '../actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, null);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="font-body">
      <p className="font-display text-3xl">Sign in</p>
      <label htmlFor="password" className="mt-6 block text-[11px] tracking-[0.3em] uppercase text-dlv-muted">Password</label>
      <div className="relative mt-2">
        <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required autoFocus
          className="h-12 w-full rounded-lg border border-black/15 bg-white px-4 pr-12 text-base" />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-1 top-1 grid h-10 w-10 place-items-center text-dlv-muted">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
      </div>
      {state?.error && <p role="alert" className="mt-3 text-sm text-[#a3392b]">{state.error}</p>}
      <button type="submit" disabled={pending}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 bg-dlv-ink text-[13px] tracking-[0.18em] uppercase text-dlv-ivory hover:bg-dlv-gold transition disabled:opacity-60">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
      </button>
    </form>
  );
}
