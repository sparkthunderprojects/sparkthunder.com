'use client';

import { ROLE_SELECT_EVENT } from '@/components/careers/events';

export interface RoleCard {
  title: string;
  /** The value of the matching option in the form's role select. */
  formRole: string;
  scope: string;
  requirements: string;
}

/** The four open roles. "Apply for this role" fills in the form and scrolls to it. */
export default function RoleCards({ roles }: { roles: RoleCard[] }) {
  function choose(role: string) {
    window.dispatchEvent(new CustomEvent(ROLE_SELECT_EVENT, { detail: role }));
    const form = document.getElementById('apply');
    form?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.history?.replaceState) window.history.replaceState(null, '', '#apply');
  }

  return (
    <ul className="mt-12 grid gap-5 md:grid-cols-2">
      {roles.map((role) => (
        <li key={role.title} className="flex flex-col border border-[#2A2A32] bg-[#1C1C21] p-7">
          <h3 className="text-xl font-black uppercase leading-tight tracking-tight text-white">{role.title}</h3>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-[#B4B6C2]">
            <span className="font-bold uppercase tracking-[0.14em] text-[#F5B800]">Scope</span>
            <span className="block pt-1">{role.scope}</span>
          </p>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-[#B4B6C2]">
            <span className="font-bold uppercase tracking-[0.14em] text-[#F5B800]">Requirements</span>
            <span className="block pt-1">{role.requirements}</span>
          </p>
          <button
            type="button"
            onClick={() => choose(role.formRole)}
            className="mt-7 self-start border border-[#F5B800] px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#F5B800] transition hover:bg-[#F5B800] hover:text-[#0E0E10] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B800]"
          >
            Apply for this role
          </button>
        </li>
      ))}
    </ul>
  );
}
