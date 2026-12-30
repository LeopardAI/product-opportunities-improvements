// Record page prototype. The layout is the mock's; every visible part is the platform's own
// design-system component, composed the way the apps compose it today. Data is made up.
import { cloneElement, createContext, Fragment, useContext, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Building2, Check, ChevronDown, CirclePlus, Download, EllipsisVertical, FileText, ListFilter, PanelLeftClose, Plus, Folder, Pencil, Search, Trash2, Unlink, Upload, Users, X, Ellipsis, Mail, Phone, TriangleAlert } from 'lucide-react';
import {
  ActionLink, ActionsMenu, ActivityTimeline, AssistantMark, Badge, ColumnSelectorPopover, FilterBuilder, SearchField, Breadcrumb, Button, Card, CardContent, CardHeader,
  CardTitle, Checkbox, DataTable, DatePicker, FileDropzone, FloatingPanel, IconButton, Input, Modal,
  NavItem, NoteBody, NoteComposer, NoteThread, Popover, PopoverContent, PopoverTrigger, Select, SelectContent, SelectItem, SelectTrigger,
  SelectValue, Tabs, TabsContent, TabsList, TabsTrigger, TitleCount, Tooltip, type ColumnDef, type ColumnDefinition, type QueryClause, type QueryGroup,
} from '@leopard/design-system';
import { ChatPanel } from '@shell/components/chat/chat-panel';
import logo from '@shell/public/images/376_4C_COVENTRY_wTag-White.svg';

// ---------- made-up data ----------
type Doc = { type: 'doc'; content: unknown[] };
const doc = (text: string): Doc => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] });
const STAGES = [
  ['QUALIFIED', 'Qualified'], ['GATHERING_RECORDS', 'Gathering Records'], ['PRICING', 'Pricing'], ['OFFER', 'Offer'],
  ['CLOSING_PACKAGE', 'Closing Package'], ['FUNDED', 'Funded'], ['DECLINED', 'Declined'],
] as const;
const SOURCES = ['DTC', 'Direct', 'Hierarchy', 'Referral Agreement', 'Lead Gen', 'Direct Submission'];
const TYPES = ['LS', 'ECV', 'LIFEGAIN', 'LIFESPAN', 'PFP', 'SLS', 'SWAPP', 'VAR'];
const BRANDS = ['Coventry Direct', 'Coventry First'];
const ME = 'Justin Bernegger';
const DASH = '—';

// A person has any number of addresses and any number of emails, phones and faxes; one of each kind is primary.
type Address = { id: string; kind: string; line1: string; line2: string; city: string; state: string; zipCode: string; country: string; isPrimary: boolean };
type ContactPoint = { id: string; kind: string; value: string; label: string; isPrimary: boolean };
type Person = { id: string; name: string; dob: string; addresses: Address[]; contacts: ContactPoint[];
  /** Only how the made-up people are written down below; turned into addresses and contact points as the mock starts. */
  state?: string; email?: string; phone?: string; files?: FileRow[]; sex?: string; deleted?: boolean; created?: string; updated?: string };
/** An organization: a trust, a carrier, an agency. Its contact details work exactly as a person's do. */
type Org = { id: string; name: string; dba: string; kind: string; ein: string; addresses: Address[]; contacts: ContactPoint[]; files?: FileRow[]; deleted?: boolean; created?: string; updated?: string };
const ORG_KINDS = ['Unknown', 'Carrier', 'Trust', 'Provider', 'Vendor', 'Bank'];
type FileRow = { name: string; kind: string; uploaded: string; to?: ReactNode };
type Policy = { id: string; number: string; carrier: string; product: string; status: string; issued: string; face: number; roles: [string, string][]; files: FileRow[]; deleted?: boolean;
  // The rest of what the Policies app shows on a policy today, filled in below.
  name?: string; formNumber?: string; premium?: number; policyType?: string; recordStatus?: string; created?: string; updated?: string;
  deathBenefit?: number; issueState?: string; premiumMode?: string; cashValue?: number; loanBalance?: number; survivorship?: boolean; convertible?: boolean; conversionEnd?: string; riders?: string[] };
type Opp = { id: string; stage: string; source: string; type: string; brand: string; submitted: string; rush: boolean; redacted: boolean; policyIds: string[]; contacts: [string, string][]; orgs?: [string, string][]; files: FileRow[]; deleted?: boolean; created?: string; updated?: string };
const f = (name: string, kind: string, uploaded: string): FileRow => ({ name, kind, uploaded });

const people: Person[] = [
  { id: 'PR-1', name: 'Eleanor Whitfield', dob: '03/12/1941', state: 'FL', email: 'ewhitfield@example.com', phone: '(561) 555-0142', files: [f('LE report - 21st.pdf', 'LE report', '12/03/2026'), f('Medical records 2025.pdf', 'Medical records', '11/25/2026')] },
  { id: 'PR-2', name: 'Harold Whitfield', dob: '11/02/1938', state: 'FL', email: '', phone: '(561) 555-0142', files: [f('LE report - ITM.pdf', 'LE report', '12/04/2026')] },
  { id: 'PR-3', name: 'Marcus Delgado', dob: '06/21/1979', state: 'NY', email: 'mdelgado@example.com', phone: '(212) 555-0177' },
  { id: 'PR-4', name: 'Ruth Abernathy', dob: '08/30/1944', state: 'AZ', email: 'ruth.a@example.com', phone: '' },
  { id: 'PR-5', name: 'Dana Okafor', dob: '01/15/1985', state: 'PA', email: 'dokafor@example.com', phone: '(215) 555-0110' },
  { id: 'PR-6', name: 'Samuel Brandt', dob: '05/05/1936', state: 'TX', email: '', phone: '' },
  { id: 'PR-7', name: 'Priya Raman', dob: '09/09/1982', state: 'NJ', email: 'praman@example.com', phone: '(201) 555-0193' },
];
const policies: Policy[] = [
  { id: 'PL-1', number: 'LN-4471802', carrier: 'Lincoln National', product: 'Universal Life', status: 'In force', issued: '02/17/2004', face: 2500000,
    roles: [['PR-1', 'Insured'], ['PR-2', 'Insured'], ['PR-1', 'Owner'], ['PR-3', 'Beneficiary']], files: [f('Policy contract.pdf', 'Policy document', '11/20/2026'), f('In-force illustration.pdf', 'Illustration', '12/01/2026')] },
  { id: 'PL-2', number: 'JH-0093317', carrier: 'John Hancock', product: 'Whole Life', status: 'In force', issued: '09/03/1998', face: 750000, roles: [['PR-1', 'Insured'], ['PR-1', 'Owner']], files: [] },
  { id: 'PL-3', number: 'PR-8820145', carrier: 'Protective', product: 'Universal Life', status: 'In force', issued: '06/11/2009', face: 1000000, roles: [['PR-4', 'Insured'], ['PR-4', 'Owner']], files: [f('Annual statement 2026.pdf', 'Policy document', '10/02/2026')] },
  { id: 'PL-4', number: '', carrier: 'Transamerica', product: 'Term', status: 'Unverified', issued: '', face: 500000, roles: [['PR-6', 'Insured']], files: [] },
];
const fill = (p: Policy, i: number) => Object.assign(p, {
  name: p.name ?? `${p.carrier} ${p.product}`, formNumber: ['ICC14-UL100', 'WL-98-A', '', ''][i] ?? '', premium: [48200, 12650, 21900, 0][i] ?? 0, policyType: 'Life',
  recordStatus: p.status === 'Unverified' ? 'Unverified' : 'Verified', status: p.status === 'Unverified' ? '' : p.status, created: ['11/20/2026', '11/20/2026', '10/02/2026', '10/30/2026'][i] ?? '12/17/2026', updated: '12/05/2026',
  deathBenefit: p.face, issueState: ['FL', 'FL', 'AZ', ''][i] ?? '', premiumMode: p.number ? 'Annual' : '', cashValue: [312400, 188000, 96500, 0][i] ?? 0, loanBalance: [0, 25000, 0, 0][i] ?? 0,
  survivorship: i === 0, convertible: false, riders: [['Waiver of Premium', 'Accelerated Death Benefit'], ['Waiver of Premium'], [], []][i] ?? [],
});
policies.forEach(fill);
const SEX: Record<string, string> = { 'PR-1': 'Female', 'PR-2': 'Male', 'PR-3': 'Male', 'PR-4': 'Female', 'PR-5': 'Female', 'PR-6': 'Male', 'PR-7': 'Female' };
// What underwriting decided about an insured on one policy: smoker and rating class. Keyed policy:person.
const UNDERWRITING: Record<string, [string, string]> = { 'PL-1:PR-1': ['No', 'Preferred'], 'PL-1:PR-2': ['Yes', 'Standard'], 'PL-2:PR-1': ['No', 'Preferred Plus'], 'PL-3:PR-4': ['No', 'Standard'] };
const ageAtIssue = (dob: string, issued: string) => {
  if (!dob || !issued) return '';
  const [bm, bd, by] = dob.split('/').map(Number), [im, id, iy] = issued.split('/').map(Number);
  return String(iy - by - (im < bm || (im === bm && id < bd) ? 1 : 0));
};
const opps: Opp[] = [
  { id: 'O-1042', stage: 'Pricing', source: 'Referral Agreement', type: 'LS', brand: 'Coventry Direct', submitted: '11/18/2026', rush: true, redacted: false,
    policyIds: ['PL-1', 'PL-2'], contacts: [['PR-7', 'Agent'], ['PR-3', 'Primary contact'], ['PR-5', 'Contact']],
    files: [f('Authorization - Whitfield.pdf', 'Authorization', '11/18/2026'), f('Application.pdf', 'Application', '11/18/2026'), f('Agent notes.docx', 'Other', '12/05/2026')] },
  { id: 'O-1043', stage: 'Qualified', source: 'DTC', type: 'ECV', brand: 'Coventry Direct', submitted: '12/09/2026', rush: false, redacted: false, policyIds: ['PL-3'], contacts: [['PR-4', 'Primary contact']], files: [] },
  { id: 'O-1044', stage: 'Gathering Records', source: 'Hierarchy', type: 'LS', brand: 'Coventry First', submitted: '12/12/2026', rush: false, redacted: false, policyIds: [], contacts: [], files: [] },
  { id: 'O-1039', stage: 'Declined', source: 'Lead Gen', type: 'LS', brand: 'Coventry Direct', submitted: '10/30/2026', rush: false, redacted: true, policyIds: ['PL-4'], contacts: [['PR-5', 'Primary contact']], files: [f('Application.pdf', 'Application', '10/30/2026')] },
];
// Thirty more of each, generated, so the lists have enough to page, search and filter.
{
  const first = ['Walter', 'Doris', 'Leonard', 'Phyllis', 'Stanley', 'Marjorie', 'Gerald', 'Beverly', 'Norman', 'Lorraine'];
  const last = ['Hargrove', 'Castellano', 'Whitlock', 'Nakamura', 'Fitzgerald', 'Oyelaran', 'Bergstrom', 'Delacroix', 'Pemberton', 'Saldana'];
  const carriers = ['Lincoln National', 'John Hancock', 'Protective', 'Transamerica', 'Pacific Life', 'Nationwide', 'Banner Life'];
  const states = ['FL', 'NY', 'AZ', 'TX', 'PA', 'NJ', 'CA', 'OH'];
  const two = (n: number) => String(n).padStart(2, '0');
  for (let i = 0; i < 30; i++) {
    const who: Person = { id: `PR-${8 + i}`, name: `${first[i % 10]} ${last[(i * 3 + Math.floor(i / 10)) % 10]}`, dob: `${two(1 + (i * 5) % 12)}/${two(1 + (i * 7) % 28)}/${1934 + (i * 3) % 18}`, state: states[i % 8], email: i % 3 ? `${first[i % 10].toLowerCase()}${i}@example.com` : '', phone: i % 4 ? `(${300 + i * 7}) 555-${String(1000 + i * 37).slice(-4)}` : '' };
    people.push(who);
    const carrier = carriers[i % 7], product = ['Universal Life', 'Whole Life', 'Term', 'Indexed Universal Life'][i % 4];
    policies.push({ id: `PL-${5 + i}`, number: i % 6 === 5 ? '' : `${carrier.split(' ').map((w) => w[0]).join('').padEnd(2, 'X')}-${String(1000000 + i * 73417).slice(-7)}`, carrier, product, status: i % 6 === 5 ? 'Unverified' : ['In force', 'In force', 'In force', 'Lapsed'][i % 4], issued: `${two(1 + (i * 2) % 12)}/${two(1 + (i * 3) % 28)}/${1992 + i % 22}`, face: [250000, 500000, 750000, 1000000, 1500000, 2000000, 5000000][i % 7], roles: [[who.id, 'Insured'], [who.id, 'Owner']], files: [] });
    opps.push({ id: `O-${1045 + i}`, stage: STAGES[i % 7][1], source: SOURCES[i % 6], type: TYPES[i % 3 ? 0 : 1], brand: BRANDS[i % 2], submitted: `${two(9 + (i % 4))}/${two(1 + (i * 5) % 28)}/2026`, rush: i % 9 === 0, redacted: false, policyIds: [`PL-${5 + i}`], contacts: i % 2 ? [[who.id, 'Primary contact']] : [], files: [] });
  }
  policies.slice(4).forEach((x, n) => fill(x, n + 4));
  // A few term policies can still be converted, so the Conversion badge (P10) has something to show.
  ([['PL-7', '01/31/2027'], ['PL-11', '03/15/2027'], ['PL-15', '06/30/2027']] as const).forEach(([id, conversionEnd]) => Object.assign(policies.find((x) => x.id === id)!, { convertible: true, conversionEnd }));
}
let contactIds = 0;
const cid = () => `c${++contactIds}`;
const orgSeed = (n: number, name: string, kind: string, dba: string, ein: string, line1: string, city: string, state: string, zip: string, phone: string, email: string): Org => ({
  id: `OR-${n}`, name, dba, kind, ein, created: '11/18/2026', updated: '12/01/2026', files: [],
  addresses: [{ id: cid(), kind: 'Business', line1, line2: '', city, state, zipCode: zip, country: 'US', isPrimary: true }],
  contacts: [...(phone ? [{ id: cid(), kind: 'PHONE', value: phone, label: 'Main', isPrimary: true }] : []), ...(email ? [{ id: cid(), kind: 'EMAIL', value: email, label: '', isPrimary: true }] : [])],
});
const orgs: Org[] = [
  orgSeed(1, 'Whitfield Family Irrevocable Trust', 'Trust', '', '59-1840273', '1200 Bayshore Dr', 'Boca Raton', 'FL', '33432', '(561) 555-0142', ''),
  orgSeed(2, 'Raman & Associates Insurance Agency LLC', 'Vendor', 'Raman & Associates', '22-7719034', '410 Washington St, Suite 300', 'Hoboken', 'NJ', '07030', '(201) 555-0190', 'office@ramanassociates.example.com'),
  orgSeed(3, 'Lincoln National Life Insurance Company', 'Carrier', 'Lincoln Financial', '35-0472300', '1301 S Harrison St', 'Fort Wayne', 'IN', '46802', '(800) 555-0111', ''),
  orgSeed(4, 'John Hancock Life Insurance Company (U.S.A.)', 'Carrier', 'John Hancock', '01-0233346', '200 Berkeley St', 'Boston', 'MA', '02116', '(800) 555-0122', ''),
  orgSeed(5, 'First Coast Community Bank', 'Bank', '', '59-2204417', '88 Atlantic Blvd', 'Jacksonville', 'FL', '32202', '(904) 555-0133', 'trust@firstcoast.example.com'),
  orgSeed(6, 'Suncoast Medical Group PA', 'Provider', 'Suncoast Medical', '65-0918822', '2750 Tamiami Trail', 'Sarasota', 'FL', '34239', '(941) 555-0144', 'records@suncoastmed.example.com'),
];
orgs[1].contacts.push({ id: cid(), kind: 'FAX', value: '(201) 555-0191', label: '', isPrimary: true });
orgs[0].files!.push(f('Trust agreement.pdf', 'Other', '11/19/2026'));
const STREETS = ['Bayshore Dr', 'Magnolia Ave', 'Orchard Ln', 'Harbor View Rd', 'Sycamore St', 'Cypress Ct'];
const CITIES: Record<string, string> = { FL: 'Boca Raton', NY: 'New York', AZ: 'Scottsdale', TX: 'Austin', PA: 'Philadelphia', NJ: 'Hoboken', CA: 'San Diego', OH: 'Columbus' };
people.forEach((x, i) => {
  (x as Person & { sex?: string }).sex = SEX[x.id] ?? ['Male', 'Female'][i % 2];
  x.addresses = x.state ? [{ id: cid(), kind: 'Home', line1: `${1200 + i * 37} ${STREETS[i % 6]}`, line2: '', city: CITIES[x.state] ?? '', state: x.state, zipCode: String(10000 + i * 2311).slice(0, 5), country: 'US', isPrimary: true }] : [];
  x.contacts = [...(x.phone ? [{ id: cid(), kind: 'PHONE', value: x.phone, label: 'Mobile', isPrimary: true }] : []), ...(x.email ? [{ id: cid(), kind: 'EMAIL', value: x.email, label: '', isPrimary: true }] : [])];
  delete x.state; delete x.email; delete x.phone;
});
// A few with more than one, as real people have.
person0: {
  const e = people[0];
  e.addresses.push({ id: cid(), kind: 'Mailing', line1: 'PO Box 4471', line2: '', city: 'Boca Raton', state: 'FL', zipCode: '33429', country: 'US', isPrimary: false }, { id: cid(), kind: 'Previous', line1: '88 Elmwood Terrace', line2: 'Apt 4C', city: 'Hartford', state: 'CT', zipCode: '06105', country: 'US', isPrimary: false });
  e.contacts.push({ id: cid(), kind: 'PHONE', value: '(561) 555-0199', label: 'Home', isPrimary: false }, { id: cid(), kind: 'FAX', value: '(561) 555-0100', label: '', isPrimary: false });
}
// One of each kind a person has is its primary.
people.forEach((x) => ['EMAIL', 'PHONE', 'FAX'].forEach((k) => { const of = x.contacts.filter((c) => c.kind === k); if (of.length && !of.some((c) => c.isPrimary)) of[0].isPrimary = true; }));
opps.forEach((o) => Object.assign(o, { created: o.submitted, updated: '12/05/2026', orgs: o.orgs ?? [] }));
opps[0].orgs = [['OR-2', 'Agency'], ['OR-1', 'Contact']];
people.forEach((x) => Object.assign(x, { created: '11/18/2026', updated: '11/18/2026' }));
type Note = { id: string; authorName: string; createdAt: string; body: Doc };
type Act = { id: string; verb: string; actorName: string; message: { type: string; value: string }[]; createdAt: string };
const act = (actorName: string, createdAt: string, value: string, verb = 'updated'): Act => ({ id: createdAt + value, verb, actorName, message: [{ type: 'text', value: `${actorName} ${value}` }], createdAt });
const notes: Record<string, Note[]> = {
  'O-1042': [{ id: 'n1', authorName: 'Dana Okafor', createdAt: '2026-12-05T15:12:00', body: doc('Agent confirmed both insureds will sign the updated HIPAA form this week.') }],
};
const activity: Record<string, Act[]> = {
  'O-1042': [
    act('Dana Okafor', '2026-12-05T10:40:00', 'uploaded Agent notes.docx'),
    act('Dana Okafor', '2026-12-02T09:05:00', 'changed Stage from Gathering Records to Pricing'),
    act('Marcus Delgado', '2026-11-18T14:22:00', 'created the opportunity', 'created'),
  ],
};
let rerender = () => {};
const log = (id: string, value: string) => { (activity[id] ??= []).unshift(act(ME, new Date().toISOString(), value)); rerender(); };

// ---------- helpers ----------
const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const live = (r: { deleted?: boolean }) => !r.deleted;
const person = (id: string) => people.find((p) => p.id === id)!;
const policy = (id: string) => policies.find((p) => p.id === id)!;
const org = (id: string) => orgs.find((g) => g.id === id)!;
/** A person's main phone, email or state: the primary one of its kind, for the tables that show a single value. */
const contactOf = (x: Person, kind: string) => (x.contacts.find((c) => c.kind === kind && c.isPrimary) ?? x.contacts.find((c) => c.kind === kind))?.value ?? '';
const phoneOf = (x: Person) => contactOf(x, 'PHONE');
const emailOf = (x: Person) => contactOf(x, 'EMAIL');
const stateOf = (x: Person) => (x.addresses.find((a) => a.isPrimary) ?? x.addresses[0])?.state ?? '';
const clonePerson = (x: Person): Person => ({ ...x, addresses: x.addresses.map((a) => ({ ...a })), contacts: x.contacts.map((c) => ({ ...c })) });
const insuredsOf = (p: Policy) => p.roles.filter((r) => r[1] === 'Insured').map((r) => r[0]);
const oppInsureds = (o: Opp) => [...new Set(o.policyIds.flatMap((id) => insuredsOf(policy(id))))];
/** A record named by its insureds: one name, two joined by "and", or the first two and how many more. Empty when there are none. */
const insuredNames = (ids: string[]) => { const n = ids.map((id) => person(id).name); return n.length <= 2 ? n.join(' and ') : `${n[0]}, ${n[1]} and ${n.length - 2} more`; };
const oppTitle = (o: Opp) => insuredNames(oppInsureds(o)) || 'No insured yet';
/** P8 `rp-link` makes a link blue and underlined; without it a link is green, underlined when pointed at. */
const LINK = 'rp-link whitespace-nowrap text-primary underline-offset-2 hover:underline';
const RecordLink = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} className={LINK}>{children}</a>;
const OrgLink = ({ id }: { id: string }) => <RecordLink href={`#/organizations/${id}`}>{org(id).name}</RecordLink>;
const PersonLink = ({ id }: { id: string }) => <RecordLink href={`#/people/${id}`}>{person(id).name}</RecordLink>;
const PolicyLink = ({ p }: { p: Policy }) => <RecordLink href={`#/policies/${p.id}`}>{p.number || 'No policy number'}</RecordLink>;
// C27 The platform's Badge with the look proposed for it, Figma Make's. The colours are in overrides.css: outline (this), warning and info.
const MAKE_BADGE = 'rp-badge border px-2';
/** P10 What needs attention on a policy, beside its number: a status other than in force, and a conversion deadline still to come. */
function PolicyTags({ p }: { p: Policy }) {
  const badges = useReview().p10 === 'on';
  const status = p.status && p.status !== 'In force' ? p.status : '';
  if (!badges) return status ? <span className="text-gray-500">{status}</span> : null;
  const converts = p.conversionEnd && new Date(p.conversionEnd).getTime() + 864e5 > Date.now() ? p.conversionEnd : '';
  return (
    <>
      {status ? <Badge className={`${MAKE_BADGE} rp-badge-warning`}>{status}</Badge> : null}
      {converts ? <Tooltip label={`Term conversion deadline: ${converts}`}><span className="inline-flex cursor-default"><Badge className={`${MAKE_BADGE} rp-badge-info`}>Conversion<span className="sr-only"> deadline {converts}</span></Badge></span></Tooltip> : null}
    </>
  );
}
/** P10 The roles someone has on a record: a neutral outlined badge each, so colour is left for what needs attention. */
const Roles = ({ roles }: { roles: string[] }) => (useReview().p10 === 'on'
  ? <span className="inline-flex items-center gap-1">{roles.map((x) => <Badge key={x} className={MAKE_BADGE}>{x}</Badge>)}</span>
  : <>{roles.join(', ')}</>);
const NOT_YET = 'Not part of this mock yet';

// ---------- shared parts of a record page ----------
/** The one card every block of a record page wears: title, optional count and action, then the content. */
function RecordCard({ title, count, action, flush = false, className = '', children }: { title: string; count?: string; action?: ReactNode; flush?: boolean; className?: string; children: ReactNode }) {
  return (
    <Card className={`rp-card overflow-hidden ${className}`}>
      <CardHeader className="h-10 flex-row items-center justify-between space-y-0 border-b border-gray-200 px-4 py-0">
        <CardTitle className="text-base">{title}{count ? <> <TitleCount>{count}</TitleCount></> : null}</CardTitle>
        {action}
      </CardHeader>
      <CardContent className={flush ? 'p-0' : 'p-4'}>{children}</CardContent>
    </Card>
  );
}
/** P3 A table in a record's card, with the list tables' shadows beside its held columns. */
function HeldTable({ children }: { children: ReactNode }) {
  const held = useHeldShadows();
  return <div {...held} className={useReview().p3 === 'on' ? 'rp-held' : ''}>{children}</div>;
}
/** A section of the record: the card every section of the Opportunities app wears today. */
function SectionCard<T>({ title, count, action, columns, rows, empty, minWidth, pinned, rowId, showAll = false }: {
  minWidth?: number; pinned?: string[]; rowId?: (row: T) => string; showAll?: boolean; title: string; count: string; action?: { label: string; icon: typeof CirclePlus; onClick?: () => void }; columns: ColumnDef<T, unknown>[]; rows: T[]; empty: string;
}) {
  const [all, setAll] = useState(false);
  const shown = all || showAll ? rows : rows.slice(0, 5);
  return (
    <RecordCard flush className={columns.at(-1)?.id === 'actions' ? 'rp-float' : ''} title={title} count={count} action={action ? <ActionLink icon={action.icon} title={action.onClick ? undefined : NOT_YET} onClick={action.onClick} className="px-0">{action.label}</ActionLink> : null}>
      {rows.length === 0 ? <p className="px-4 py-3 text-sm text-gray-500">{empty}</p> : <HeldTable><DataTable columns={columns} data={shown} minWidth={minWidth} pinnedColumns={pinned} getRowTestId={rowId && ((r) => rowId(r))} /></HeldTable>}
      {rows.length > 5 && !showAll ? (
        <div className="border-t border-gray-200 px-2 py-1">
          <Button variant="ghost" size="sm" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</Button>
        </div>
      ) : null}
    </RecordCard>
  );
}
/** A part of a dialog form: a small heading, an optional action beside it, and what belongs under it. */
const InTab = createContext(false);
function FormSection({ title, count, action, children }: { title: string; count?: string; action?: ReactNode; children: ReactNode }) {
  // P2b In a tab the tab itself is the heading, so only the action is left to draw.
  if (useContext(InTab)) return <section>{action ? <div className="mb-2 flex justify-end">{action}</div> : null}{children}</section>;
  return (
    <section className="pt-6 first:pt-0">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">{title}{count ? <> <TitleCount>{count}</TitleCount></> : null}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}
const plural = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

type Field = { key: string; label: string; kind?: 'select' | 'date' | 'check' | 'money' | 'multi'; wide?: boolean; span2?: boolean; options?: readonly string[]; readonly?: boolean; onCreate?: boolean; show?: (v: unknown, rec: Record<string, unknown>) => ReactNode };
const shown = (fl: Field, v: unknown, rec: Record<string, unknown> = {}): ReactNode =>
  fl.show ? fl.show(v, rec) : fl.kind === 'check' ? (v ? 'Yes' : 'No') : fl.kind === 'money' ? money((v as number) ?? 0) : fl.kind === 'multi' ? ((v as string[]) ?? []).join(', ') || DASH : (v as string) || DASH;
type FieldGroup = { heading: string; fields: Field[] };
/**
 * Fields as every Details shows them: a label with its value under it, three across. Reading and editing are
 * the same grid with the same row height, so nothing changes size and no value moves when Edit is pressed: a
 * control is as tall as a line of text, and pulled left by its own padding so its text stands where the value
 * stood. In a dialog there is no read view to line up with, so the controls sit square under their labels.
 * `cur` is what is being edited (null when reading); `rec` is what is shown.
 */
function FieldGrid({ list, rec, cur, editable, set, bare }: { list: Field[]; rec: Record<string, unknown>; cur: Record<string, unknown> | null; editable: (fl: Field) => boolean; set: (key: string, value: unknown) => void; bare: boolean }) {
  const CONTROL = bare ? 'h-8 w-full px-2.5 text-sm' : 'h-7 -ml-2 w-[calc(100%+0.5rem)] px-2 text-sm';
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-3">
      {list.map((fl) => (
        <div key={fl.key} className={fl.wide ? 'min-w-0 sm:col-span-3' : fl.span2 ? 'min-w-0 sm:col-span-2' : 'min-w-0'}>
          <dt className="text-xs font-medium text-gray-500">{fl.label}</dt>
          <dd className={`flex items-center text-sm text-gray-900 ${bare ? 'mt-1 h-8' : 'h-7'}`}>
            {!cur || !editable(fl) ? <span className="min-w-0 truncate">{shown(fl, rec[fl.key], rec)}</span> : fl.kind === 'check' ? (
              <label className="flex items-center gap-2">
                <Checkbox checked={Boolean(cur[fl.key])} onCheckedChange={(v) => set(fl.key, v === true)} />
                {cur[fl.key] ? 'Yes' : 'No'}
              </label>
            ) : fl.kind === 'multi' ? (
              // Several of a fixed list, in a control one line tall: the choices open beneath it.
              <Popover>
                <PopoverTrigger asChild>
                  <button type="button" aria-label={fl.label} className={`${CONTROL} flex items-center justify-between rounded-md border border-gray-300 bg-white text-left focus:outline-none focus:ring-2 focus:ring-primary/50`}>
                    <span className="truncate">{((cur[fl.key] as string[]) ?? []).join(', ') || 'None'}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-50" aria-hidden />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-72 p-2">
                  {fl.options!.map((o) => {
                    const on = ((cur[fl.key] as string[]) ?? []).includes(o);
                    return (
                      <label key={o} className="flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-gray-50">
                        <Checkbox checked={on} onCheckedChange={(v) => set(fl.key, fl.options!.filter((x) => (x === o ? v === true : ((cur[fl.key] as string[]) ?? []).includes(x))))} />
                        {o}
                      </label>
                    );
                  })}
                </PopoverContent>
              </Popover>
            ) : fl.kind === 'money' ? (
              <Input aria-label={fl.label} containerClassName="w-full" className={CONTROL} inputMode="decimal" value={cur[fl.key] ? String(cur[fl.key]) : ''} onChange={(e) => set(fl.key, Number(e.target.value.replace(/[^0-9.]/g, '')) || 0)} />
            ) : fl.kind === 'date' ? (
              <DatePicker aria-label={fl.label} className="w-full" inputClassName={CONTROL} dateString={(cur[fl.key] as string) ?? ''} onChangeDateString={(v) => set(fl.key, v)} />
            ) : fl.options ? (
              <Select value={cur[fl.key] as string} onValueChange={(v) => set(fl.key, v)}>
                <SelectTrigger aria-label={fl.label} className={CONTROL}><SelectValue /></SelectTrigger>
                <SelectContent>{fl.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            ) : (
              <Input aria-label={fl.label} containerClassName="w-full" className={CONTROL} value={(cur[fl.key] as string) ?? ''} onChange={(e) => set(fl.key, e.target.value)} />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
/** A part of Details that is not a plain field: how to copy it for editing, draw it, and keep it on Save. */
type DetailsExtra = { clone: (rec: never) => Record<string, unknown>; draw: (target: never, editing: boolean, bare: boolean) => ReactNode; save: (form: never) => void };
/** What deleting says, wherever it is done from. */
const deleteText = (n: number) => `${n === 1 ? 'It' : 'They'} will be removed from lists and from the records ${n === 1 ? 'it is' : 'they are'} linked to. Those other records are not changed.`;
/** P3 The record a list's row menu asked to edit: its page opens with Details ready to type in, once. */
let editNext = '';
function DetailsCard({ rec, fields, more = [], title = 'Details', creating = false, bare = false, extra, edit = 0, onSaved = () => {} }: { /** P6 Counts the presses of Edit in the page's header: each opens the card for typing. */ edit?: number; rec: Record<string, unknown> & { id: string }; fields: Field[]; more?: FieldGroup[]; title?: string; creating?: boolean; bare?: boolean; extra?: DetailsExtra; onSaved?: () => void }) {
  const [form, setForm] = useState<Record<string, unknown> | null>(() => (!creating && editNext === rec.id ? (extra ? extra.clone(rec as never) : { ...rec }) : null));
  useEffect(() => { editNext = ''; }, []);
  // Creating: the card is the form. It is open from the start and what is typed goes straight onto the draft.
  const cur = creating ? rec : form;
  // A field set once when the record is made (a policy's type) can still be set later while it is empty.
  const editable = (fl: Field) => !fl.readonly || Boolean(fl.onCreate && (creating || !rec[fl.key]));
  // P5 The stage can also be moved from the stage bar while Details is open for typing: the form follows, so Save does not put it back.
  useEffect(() => setForm((f) => (f && f.stage !== rec.stage ? { ...f, stage: rec.stage } : f)), [rec.stage]);
  useEffect(() => { if (edit) setForm((f) => f ?? (extra ? extra.clone(rec as never) : { ...rec })); }, [edit]);
  // The fields beyond the key ones, opened in place: closed, the card is the same short shape on every record.
  const [open, setOpen] = useState(false);
  const set = (k: string, v: unknown) => { if (creating) { rec[k] = v; rerender(); } else setForm({ ...form, [k]: v }); };
  const text = (fl: Field, v: unknown) => (fl.kind === 'check' ? (v ? 'Yes' : 'No') : fl.kind === 'money' ? money((v as number) ?? 0) : fl.kind === 'multi' ? ((v as string[]) ?? []).join(', ') || 'none' : (v as string) || 'empty');
  const save = () => {
    [...fields, ...more.flatMap((g) => g.fields)].forEach((fl) => {
      if (!fl.readonly && String(form![fl.key] ?? '') !== String(rec[fl.key] ?? '')) {
        log(rec.id, `changed ${fl.label} from ${text(fl, rec[fl.key])} to ${text(fl, form![fl.key])}`);
        rec[fl.key] = form![fl.key];
      }
    });
    extra?.save(form as never);
    (rec as { updated?: string }).updated = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
    setForm(null);
    onSaved();
  };
  const grid = (list: Field[]) => <FieldGrid list={list} rec={rec} cur={cur} editable={editable} set={set} bare={bare} />;
  // In a dialog the same fields are a plain section of the form: no card around them and no buttons of their own.
  if (bare) {
    return (
      <FormSection title={title}>
        {grid(fields)}
        {open ? more.map((g) => (
          <div key={g.heading} className="mt-4 border-t border-gray-100 pt-3">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{g.heading}</h4>
            {grid(g.fields)}
          </div>
        )) : null}
        {extra ? extra.draw(rec as never, true, true) : null}
        {more.length ? <Button variant="ghost" size="sm" className="-ml-3 mt-2" onClick={() => setOpen(!open)}>{open ? 'Show fewer fields' : `Show all ${fields.length + more.flatMap((g) => g.fields).length} fields`}</Button> : null}
      </FormSection>
    );
  }
  return (
    <RecordCard flush title={title} action={creating ? null : form ? (
      <span className="flex gap-2">
        <Button variant="outline" size="sm" className="h-7" onClick={() => setForm(null)}>Cancel</Button>
        <Button size="sm" className="h-7" onClick={save}>Save</Button>
      </span>
    ) : <ActionLink icon={Pencil} className="px-0" onClick={() => setForm(extra ? extra.clone(rec as never) : { ...rec })}>Edit</ActionLink>}>
      <div className="p-4">
        {grid(fields)}
        {open ? more.map((g) => (
          <div key={g.heading} className="mt-4 border-t border-gray-100 pt-3">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{g.heading}</h4>
            {grid(g.fields)}
          </div>
        )) : null}
        {extra ? extra.draw((cur ?? rec) as never, Boolean(cur), false) : null}
      </div>
      {more.length ? (
        <div className="border-t border-gray-200 px-2 py-1">
          <Button variant="ghost" size="sm" onClick={() => setOpen(!open)}>{open ? 'Show fewer fields' : `Show all ${fields.length + more.flatMap((g) => g.fields).length} fields`}</Button>
        </div>
      ) : null}
    </RecordCard>
  );
}

/** Somewhere a document can be attached from the record being looked at: the record itself, or one linked to it. */
type Target = { key: string; kind: 'opportunity' | 'policy' | 'person' | 'organization'; label: string; files: FileRow[] };
/** What a type of document has to be attached to. An LE report is about a person; a policy document about a policy. The rest go on any record. */
const DOC_TYPES: { type: string; needs?: 'policy' | 'person' }[] = [
  { type: 'Authorization' }, { type: 'Application' }, { type: 'Illustration', needs: 'policy' }, { type: 'Policy document', needs: 'policy' },
  { type: 'LE report', needs: 'person' }, { type: 'Medical records', needs: 'person' }, { type: 'Other' },
];
// How a type reads at the start of a sentence: "An LE report is", "Medical records are".
const said = (type: string) => (type === 'LE report' ? 'An LE report is' : type === 'Medical records' ? 'Medical records are' : `A${/^[AEIO]/.test(type) ? 'n' : ''} ${type.toLowerCase()} is`);
const needOf = (type: string) => DOC_TYPES.find((t) => t.type === type)?.needs;
const allowed = (type: string, targets: Target[]) => (needOf(type) ? targets.filter((t) => t.kind === needOf(type)) : targets);

type UploadRow = { name: string; type: string; to: string };
type Want = { type: string; to: string };
const uploadsReady = (rows: UploadRow[]) => rows.every((r) => r.type && r.to);
const commitUploads = (rows: UploadRow[], targets: Target[]) => rows.forEach((r) => targets.find((t) => t.key === r.to)!.files.push({ name: r.name, kind: r.type, uploaded: today() }));

/** Each file to upload is given a type and the record it is attached to; the type decides which records it can be. */
function UploadFields({ targets, rows, setRows, compact = false, want }: { /** P7 The type and record a new file starts with, when it is uploaded to fill a gap. */ want?: Want; targets: Target[]; rows: UploadRow[]; setRows: (rows: UploadRow[]) => void; compact?: boolean }) {
  const patch = (i: number, change: Partial<UploadRow>) => setRows(rows.map((r, n) => {
    if (n !== i) return r;
    const next = { ...r, ...change };
    // A new type may not allow the record chosen before: fall back to the first it does allow, or to none.
    if (change.type && !allowed(next.type, targets).some((t) => t.key === next.to)) next.to = allowed(next.type, targets)[0]?.key ?? '';
    return next;
  }));
  return (
    <>
      <FileDropzone className={compact ? 'rp-drop' : ''} label="Drop files here, or click to choose" hint={compact ? undefined : 'Several at once is fine'} onFiles={(files) => setRows([...rows, ...files.map((x) => ({ name: x.name, type: want?.type ?? '', to: want?.to ?? '' }))])} />
      {rows.length ? (
        <ul className="mt-3 flex flex-col gap-3">
          {rows.map((r, i) => {
            const options = r.type ? allowed(r.type, targets) : [];
            const need = needOf(r.type);
            return (
              <li key={i} className="rounded-lg border border-gray-200 bg-white p-3">
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4 shrink-0 text-gray-500" aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-medium text-gray-900" title={r.name}>{r.name}</span>
                  <IconButton size="sm" variant="ghost" aria-label={`Do not upload ${r.name}`} title="Do not upload this file" onClick={() => setRows(rows.filter((_, n) => n !== i))}><X className="h-4 w-4" aria-hidden /></IconButton>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="rp-label">Type</span>
                    <Select value={r.type} onValueChange={(type) => patch(i, { type })}>
                      <SelectTrigger aria-label={`Type of ${r.name}`}><SelectValue placeholder="Choose a type" /></SelectTrigger>
                      <SelectContent>{DOC_TYPES.map((t) => <SelectItem key={t.type} value={t.type}>{t.type}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="rp-label">Attach to</span>
                    <Select value={r.to} disabled={!r.type || options.length === 0} onValueChange={(to) => patch(i, { to })}>
                      <SelectTrigger aria-label={`Attach ${r.name} to`}><SelectValue placeholder={r.type ? 'Choose a record' : 'Choose a type first'} /></SelectTrigger>
                      <SelectContent>{options.map((t) => <SelectItem key={t.key} value={t.key}>{t.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                {need ? (
                  <p className={`mt-2 text-xs ${options.length ? 'text-gray-500' : 'text-danger'}`}>
                    {options.length ? `${said(r.type)} attached to a ${need}.` : `${said(r.type).replace(/ (is|are)$/, ' must be')} attached to a ${need}, and there is no ${need} on this record yet. Add the ${need} first.`}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );
}

/** Upload from a record's Documents card. */
function UploadDialog({ targets, onDone, want }: { targets: Target[]; onDone: () => void; want?: Want }) {
  const [rows, setRows] = useState<UploadRow[]>([]);
  const upload = () => {
    commitUploads(rows, targets);
    log(targets[0].key, rows.length === 1 ? `uploaded ${rows[0].name}` : `uploaded ${rows.length} documents`);
    onDone();
  };
  return (
    <PageDialog title={want ? `Upload ${want.type === 'LE report' ? want.type : want.type.toLowerCase()}` : 'Upload documents'} onClose={onDone}
      dirty={rows.length > 0} footer={<><Button disabled={rows.length === 0 || !uploadsReady(rows)} onClick={upload}>{rows.length > 1 ? `Upload ${rows.length} documents` : 'Upload'}</Button></>}>
      {want ? <p className="mb-3 text-sm text-gray-600">For: {targets.find((t) => t.key === want.to)?.label}</p> : null}
      <UploadFields targets={targets} rows={rows} setRows={setRows} want={want} />
    </PageDialog>
  );
}

/** A document opens in a new browser tab, in the browser's own viewer; here a stand-in page, since the files are made up. */
const openDocument = (d: FileRow) => {
  const page = `<title>${d.name}</title><body style="font:16px system-ui;margin:15vh auto;max-width:32rem;color:#212529"><h1 style="font-size:20px">${d.name}</h1><p>${d.kind} · uploaded ${d.uploaded}</p><p style="color:#535a65">Design prototype: the real document would show here, in the browser's own viewer.</p></body>`;
  window.open(URL.createObjectURL(new Blob([page], { type: 'text/html' })), '_blank');
};

/** Documents in the narrow column: two lines a document, since a table does not fit there. */
function DocumentsCard({ docs, targets }: { docs: FileRow[]; targets: Target[] }) {
  const [all, setAll] = useState(false);
  const [uploading, setUploading] = useState(false);
  const shown = all ? docs : docs.slice(0, 5);
  return (
    <RecordCard flush title="Documents" count={plural(docs.length, 'document', 'documents')} action={<ActionLink icon={Upload} className="px-0" onClick={() => setUploading(true)}>Upload</ActionLink>}>
      {uploading ? <UploadDialog targets={targets} onDone={() => setUploading(false)} /> : null}
      {docs.length === 0 ? <p className="px-4 py-3 text-sm text-gray-500">No documents yet.</p> : (
        <ul className="divide-y divide-gray-100">
          {shown.map((d, i) => (
            <li key={i} className="flex gap-2 px-4 py-2 text-sm">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" aria-hidden />
              <div className="min-w-0 flex-1">
                <button type="button" className="rp-link block max-w-full truncate text-left text-gray-900 hover:underline" title={`Open ${d.name} in a new tab`} onClick={() => openDocument(d)}>{d.name}</button>
                <div className="truncate text-xs text-gray-500">{d.kind} · {d.to} · <span className="tabular-nums">{d.uploaded}</span></div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {docs.length > 5 ? (
        <div className="border-t border-gray-200 px-2 py-1">
          <Button variant="ghost" size="sm" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${docs.length}`}</Button>
        </div>
      ) : null}
    </RecordCard>
  );
}

/** The narrow column, the same on every record: Notes, Documents, then Activity. A record being created has no Activity yet. */
function SideColumn({ id, docs, targets, created, updated, showActivity = true, onChange }: { id: string; docs: FileRow[]; targets: Target[]; created?: string; updated?: string; showActivity?: boolean; onChange: () => void }) {
  const [popped, setPopped] = useState<string[]>([]);
  const list = notes[id] ?? [];
  return (
    <>
      <RecordCard title="Notes" count={plural(list.length, 'note', 'notes')} className="rp-notes">
        <div className="flex flex-col gap-3">
          <NoteComposer
            className="rp-compose"
            key={list.length}
            mentionCandidates={people.map((p) => ({ id: p.id, displayName: p.name }))}
            onSubmit={(body) => {
              (notes[id] ??= []).push({ id: 'n' + Date.now(), authorName: ME, createdAt: new Date().toISOString(), body: body as Doc });
              if (showActivity) log(id, 'added a note');
              onChange();
            }}
          />
          <NoteThread notes={list.map((n) => ({ ...n, onPopOut: () => setPopped((ids) => [...ids.filter((x) => x !== n.id), n.id]) }))} />
        </div>
        {popped.map((nid, i) => {
          const n = list.find((x) => x.id === nid);
          return n ? (
            <FloatingPanel key={nid} title={n.authorName} zIndex={40 + i} defaultRect={{ x: 96 + i * 28, y: 96 + i * 28, width: 340, height: 280 }}
              onFocus={() => setPopped((ids) => [...ids.filter((x) => x !== nid), nid])} onClose={() => setPopped((ids) => ids.filter((x) => x !== nid))}>
              <NoteBody body={n.body} />
            </FloatingPanel>
          ) : null;
        })}
      </RecordCard>
      <DocumentsCard docs={docs} targets={targets} />
      {/* When the record was made and last changed is part of its history: the foot of Activity, on every record. */}
      {showActivity ? (
        <RecordCard flush title="Activity" className="rp-activity">
          <div className="p-4"><ActivityTimeline items={activity[id] ?? []} /></div>
          {created ? (
            <dl className="flex flex-wrap gap-x-6 gap-y-1 border-t border-gray-200 px-4 py-2 text-xs text-gray-500">
              <div className="flex gap-1.5"><dt>Created</dt><dd className="tabular-nums">{created}</dd></div>
              {updated ? <div className="flex gap-1.5"><dt>Updated</dt><dd className="tabular-nums">{updated}</dd></div> : null}
            </dl>
          ) : null}
        </RecordCard>
      ) : null}
    </>
  );
}

type Trail = { label: string; onSelect?: () => void }[];
/** A record being created: the page is the form. What Save and Cancel do, and what Save is called. */
/**
 * A record made or changed through a dialog that was opened from a form not yet saved. It depends on that
 * form: kept (commit) when the form is saved, taken back (undo) when the form is cancelled.
 */
type Deferred = { undo: () => void; commit: () => void };
type Creating = { saveLabel: string; onSave: () => void; onCancel: () => void; deferred: Deferred[] };

/**
 * A record's page, in two columns of cards. Also the page a record is created on: then Details is open for
 * typing, there is no Activity, and Cancel and Create are in the header. The dialog versions of the same
 * forms are PolicyDialog and PersonDialog: the same fields and information, laid out for a dialog.
 */
function RecordPage({ app, crumb, title, sub, noun, label, rec, fields, more, extra, docs, targets, creating, heading, banner, left, children }: {
  app: string; crumb: string; title: string; sub: string; noun: string; label: string; rec: { id: string; deleted?: boolean; created?: string; updated?: string };
  fields: Field[]; more?: FieldGroup[]; extra?: DetailsExtra; docs: FileRow[]; targets: Target[]; creating?: Creating; /** P6 Replaces the header with the Figma Make one: this under it, the parts of the detail line, and whose initials. */ heading?: { initials: string; line: string; summary: ReactNode }; /** P5 Shown under the header, across both columns. */ banner?: ReactNode; /** P7 What is left to do, at the top of the narrow column; given how to open Details for typing. */ left?: (edit: () => void) => ReactNode; children: ReactNode;
}) {
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);
  const [confirming, setConfirming] = useState(false);
  const [edit, setEdit] = useState(0);
  const todo = creating ? null : left?.(() => setEdit((n) => n + 1));
  const cards = (
    <div className={`rp-cols ${todo ? 'rp-has-left' : ''}`}>
      {todo}
      <div className="flex min-w-0 flex-col gap-4">
        <DetailsCard rec={rec as never} fields={fields} more={more} extra={extra} creating={Boolean(creating)} edit={edit} onSaved={refresh} />
        {children}
      </div>
      <div className="flex min-w-0 flex-col gap-4"><SideColumn id={rec.id} docs={docs} targets={targets} created={rec.created} updated={rec.updated} showActivity={!creating} onChange={refresh} /></div>
    </div>
  );
  return (
    <div className="rp-page">
      <Breadcrumb items={[{ label: crumb, href: `#/${app}` }, { label: creating ? `New ${noun}` : label }]} />
      {heading && !creating ? (
        <>
          <header className="rp-heading -mx-6 border-b border-gray-200 px-6 pb-5 pt-3">
            <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-medium text-gray-900">{heading.initials || <Users className="h-5 w-5" />}</span>
            <div className="min-w-0">
              <h2 className="flex min-h-11 items-center text-3xl font-semibold leading-9 tracking-tight">{title}</h2>
              <p className="mt-1 text-sm text-gray-600">{heading.line}</p>
            </div>
            <span className="flex min-h-11 shrink-0 items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setEdit((n) => n + 1)}><Pencil className="mr-1.5 h-4 w-4" aria-hidden />Edit</Button>
              <IconMenu label={`More actions for ${noun} ${label}`} trigger={<IconButton variant="outline" className="h-8 w-8"><Ellipsis className="h-4 w-4" aria-hidden /></IconButton>}
                items={[{ label: 'Delete', icon: Trash2, danger: true, run: () => setConfirming(true) }]} />
            </span>
            <div className="rp-summary">{heading.summary}</div>
          </header>
          <div className="-mx-6 mb-4 border-b border-gray-200 px-6 pt-4 empty:mb-0 empty:h-4 empty:border-0 empty:p-0">{banner}</div>
        </>
      ) : (
        <>
          <header className="flex items-start justify-between gap-4 pb-3 pt-2">
            <div className="min-w-0">
              <h2 className="text-xl font-semibold">{creating ? `New ${noun}` : title}</h2>
              {creating ? null : <p className="text-sm text-gray-600">{sub}</p>}
            </div>
            {creating ? (
              <span className="flex shrink-0 gap-2"><Button variant="outline" onClick={creating.onCancel}>Cancel</Button><Button onClick={creating.onSave}>{creating.saveLabel}</Button></span>
            ) : <ActionsMenu items={[{ id: 'delete', label: 'Delete', onSelect: () => setConfirming(true) }]} />}
          </header>
          {creating ? null : banner}
        </>
      )}
      {cards}
      <Modal open={confirming} onOpenChange={setConfirming} size="sm" title={`Delete ${noun} ${label}?`}
        description={deleteText(1)}
        footer={<>
          <Button variant="outline" onClick={() => setConfirming(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { rec.deleted = true; location.hash = `#/${app}`; }}>Delete</Button>
        </>} />
    </div>
  );
}

// ---------- columns ----------
/** Every document connected to a record: its own, then those on the records linked to it, each saying where it is attached. */
const docsOn = (own: FileRow[], ownLabel: string, pols: Policy[], personIds: string[], orgIds: string[] = []): FileRow[] => [
  ...own.map((d) => ({ ...d, to: ownLabel })),
  ...pols.flatMap((p) => p.files.map((d) => ({ ...d, to: <PolicyLink p={p} /> }))),
  ...personIds.flatMap((id) => (person(id).files ?? []).map((d) => ({ ...d, to: <PersonLink id={id} /> }))),
  ...orgIds.flatMap((id) => (org(id).files ?? []).map((d) => ({ ...d, to: <OrgLink id={id} /> }))),
];
// On a record's Opportunities card: plain text, as the opportunity's own Details shows its stage. No pills.
const oppCardColumns: ColumnDef<Opp, unknown>[] = [
  { id: 'id', header: 'Opportunity', cell: ({ row }) => <span className="font-medium tabular-nums"><RecordLink href={`#/opportunities/${row.original.id}`}>{row.original.id}</RecordLink></span> },
  { id: 'insured', header: 'Insured', cell: ({ row }) => oppTitle(row.original) },
  { id: 'stage', header: 'Stage', cell: ({ row }) => row.original.stage },
  { id: 'submitted', header: 'Submitted', cell: ({ row }) => <span className="tabular-nums">{row.original.submitted || DASH}</span> },
];
const face: ColumnDef<Policy, unknown> = { id: 'face', header: 'Face Amount', cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{money(row.original.face)}</span> };
/** A linked row's actions: the pencil opens that record's own form; unlink takes it off this record, deleting nothing. */
const rowActions = (what: string, from: string, unlink = true, onEdit?: () => void, onUnlink?: () => void, edit = true) => (
  <span className="flex justify-end gap-1">
    {edit ? <IconButton size="sm" variant="ghost" aria-label={`Edit ${what}`} title={`Edit ${what}`} onClick={onEdit}><Pencil className="h-4 w-4" aria-hidden /></IconButton> : null}
    {unlink ? (
      <IconButton size="sm" variant="ghost" aria-label={`Remove ${what} from this ${from}`} title={`Remove ${what} from this ${from}`} onClick={onUnlink}><Unlink className="h-4 w-4" aria-hidden /></IconButton>
    ) : <span className="h-7 w-7" aria-hidden />}
  </span>
);

// ---------- a dialog over the page that leaves the assistant usable ----------
/**
 * The design system's Modal covers the whole window and takes the keyboard, the assistant panel included.
 * This one looks the same but covers only the page, so the assistant stays visible and can be typed into
 * while a form is open.
 */
function PageDialog({ title, trail, hidden = false, dirty = false, onClose, footer, children }: { title: string; trail?: Trail; hidden?: boolean; dirty?: boolean; onClose: () => void; footer: ReactNode; children: ReactNode }) {
  // Leaving with something typed asks first: nothing in a dialog is kept until Save.
  const [leaving, setLeaving] = useState(false);
  const leave = () => (dirty ? setLeaving(true) : onClose());
  useEffect(() => { if (hidden) return; const on = (e: KeyboardEvent) => e.key === 'Escape' && leave(); addEventListener('keydown', on); return () => removeEventListener('keydown', on); });
  return createPortal(
    // Hidden, not unmounted, while a form stepped into from this one is open: what was typed here is kept.
    <div hidden={hidden} className={`absolute inset-0 z-40 items-start justify-center overflow-auto bg-black/50 p-6 ${hidden ? '' : 'flex'}`} onMouseDown={(e) => e.target === e.currentTarget && leave()}>
      <div role="dialog" aria-label={title} className="relative w-full max-w-2xl rounded-lg border border-gray-200 bg-white p-6 shadow-lg">
        {/* Where this form was stepped into from, when it was: the way back is the trail's first part. */}
        {trail ? <Breadcrumb className="mb-3" items={trail.map((t) => ({ label: t.label, href: t.onSelect ? '#' : undefined, onSelect: t.onSelect && leave }))} /> : null}
        <h2 className="text-lg font-semibold leading-none">{title}</h2>
        <button type="button" aria-label="Close" className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100" onClick={leave}><X className="h-4 w-4" /></button>
        {/* One form style inside a dialog: every label and every control the same size (see .rp-form). */}
        <div className="rp-form mt-5">{children}</div>
        {leaving ? (
          <div className="mt-4 flex items-center justify-end gap-2 border-t border-gray-200 pt-4">
            <span className="mr-auto text-sm text-gray-700">Discard what you have entered?</span>
            <Button variant="outline" onClick={() => setLeaving(false)}>Keep editing</Button>
            <Button variant="danger" onClick={onClose}>Discard</Button>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-end gap-2 border-t border-gray-200 pt-4">
            <Button variant="outline" onClick={leave}>{trail ? 'Back' : 'Cancel'}</Button>
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.getElementById('page-layer')!,
  );
}

const POLICY_ROLES = ['Insured', 'Owner', 'Beneficiary'];
const OPP_ROLES = ['Contact', 'Primary contact', 'Agent'];
const ORG_ROLES = ['Contact', 'Primary contact', 'Agency'];
const has = (a: string, b: string, min = 3) => b.trim().length >= min && a.toLowerCase().includes(b.trim().toLowerCase());
const today = () => new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
let drafts = 0;
const newPolicy = (): Policy => ({ id: `PL-${policies.length + 1 + drafts++}`, number: '', carrier: '', product: '', status: '', issued: '', face: 0, roles: [], files: [], name: '', formNumber: '', premium: 0, policyType: 'Life', recordStatus: 'Unverified', riders: [], created: today(), updated: today() });
const newPerson = (): Person => ({ id: `PR-${people.length + 1 + drafts++}`, name: '', dob: '', addresses: [], contacts: [], files: [], created: today(), updated: today() });
const newOrg = (): Org => ({ id: `OR-${orgs.length + 1 + drafts++}`, name: '', dba: '', kind: 'Unknown', ein: '', addresses: [], contacts: [], files: [], created: today(), updated: today() });
const orgLine = (g: Org) => <><span className="font-medium">{g.name}</span> · {g.kind}{stateOf(g as never) ? ` · ${stateOf(g as never)}` : ''}</>;
const newOpp = (): Opp => ({ id: `O-${1075 + drafts++}`, stage: 'Qualified', source: '', type: '', brand: '', submitted: today(), rush: false, redacted: false, policyIds: [], contacts: [], orgs: [], files: [], created: today(), updated: today() });
const policyTarget = (p: Policy, self = false): Target => ({ key: p.id, kind: 'policy', label: self ? 'This policy' : `Policy ${p.number || p.carrier || 'with no number'}`, files: p.files });
const personTarget = (x: Person, self = false): Target => ({ key: x.id, kind: 'person', label: self ? 'This person' : x.name || 'Unnamed person', files: (x.files ??= []) });
const orgTarget = (g: Org, self = false): Target => ({ key: g.id, kind: 'organization', label: self ? 'This organization' : g.name || 'Unnamed organization', files: (g.files ??= []) });
const policyLine = (p: Policy) => <><span className="font-medium">{p.number || 'No policy number'}</span> · {p.carrier || 'No carrier'} · {insuredsOf(p).map((id) => person(id).name).join(', ') || 'No insured'} · <span className="tabular-nums">{money(p.face)}</span></>;
const personLine = (x: Person) => <><span className="font-medium">{x.name}</span>{x.dob ? ` · born ${x.dob}` : ''}{stateOf(x) ? ` · ${stateOf(x)}` : ''}</>;

/**
 * The top of an add form in the dialog: the way to link a record that already exists instead of making a
 * new one. A search, and, unasked, any existing record that looks like what is being typed below.
 */
function LinkExisting<T extends { id: string }>({ noun, placeholder, search, lookalikes, line, here, onUse }: {
  noun: string; placeholder: string; search: (q: string) => T[]; lookalikes: T[]; line: (r: T) => ReactNode; here: (r: T) => boolean; onUse: (r: T) => void;
}) {
  const [q, setQ] = useState('');
  const found = q.trim().length >= 2 ? search(q) : [];
  const rows = q.trim().length >= 2 ? found : lookalikes;
  const alike = q.trim().length < 2 && lookalikes.length > 0;
  return (
    <div className="mb-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-gray-400" aria-hidden />
        <Input aria-label={`Find an existing ${noun}`} className="rp-search" placeholder={`${placeholder} to link an existing one instead`} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {q.trim().length >= 2 && found.length === 0 ? <p className="mt-2 text-sm text-gray-500">Nothing found. Carry on below to add a new {noun}.</p> : null}
      {rows.length ? (
        <div className={`mt-2 rounded-lg p-2 ${alike ? 'bg-amber-50' : 'bg-gray-50'}`}>
          {alike ? <p className="mb-2 px-1 text-sm font-medium text-amber-900">{lookalikes.length === 1 ? `This looks like a ${noun} we already have` : 'These look like ones we already have'}</p> : null}
          <ul className="flex flex-col gap-1">
            {rows.slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-1.5 text-sm">
                <span className="min-w-0 truncate">{line(r)}</span>
                {here(r) ? <span className="shrink-0 text-xs text-gray-500">Already here</span> : <Button variant="outline" size="sm" className="h-7 shrink-0" onClick={() => onUse(r)}>Use this {noun}</Button>}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
const findPolicies = (q: string) => policies.filter((p) => live(p) && (has(p.number, q, 2) || has(p.carrier, q, 2) || insuredsOf(p).some((id) => has(person(id).name, q, 2))));
const policiesLike = (d: Policy) => policies.filter((p) => live(p) && p.id !== d.id && (has(p.number, d.number) || insuredsOf(p).some((id) => insuredsOf(d).includes(id))) && (d.carrier.trim().length < 3 || has(p.carrier, d.carrier)));
const findOrgs = (q: string) => orgs.filter((g) => live(g) && (has(g.name, q, 2) || has(g.dba, q, 2)));
const orgsLike = (d: { id: string; name: string }) => orgs.filter((g) => live(g) && g.id !== d.id && has(g.name, d.name));
const findPeople = (q: string) => people.filter((x) => live(x) && has(x.name, q, 2));
const peopleLike = (d: Person) => people.filter((x) => live(x) && x.id !== d.id && has(x.name, d.name));

const blankAddress = (a: Address) => !(a.line1 || a.line2 || a.city || a.state || a.zipCode).trim();
/** Rows left empty while editing are not kept. */
const tidyContacts = (x: Person) => {
  x.addresses = x.addresses.filter((a) => !blankAddress(a));
  x.contacts = x.contacts.filter((c) => c.value.trim());
  if (x.addresses.length && !x.addresses.some((a) => a.isPrimary)) x.addresses[0].isPrimary = true;
  ['EMAIL', 'PHONE', 'FAX'].forEach((k) => { const of = x.contacts.filter((c) => c.kind === k); if (of.length && !of.some((c) => c.isPrimary)) of[0].isPrimary = true; });
};
const ADDRESS_KINDS = [{ value: 'Home', label: 'Home' }, { value: 'Mailing', label: 'Mailing' }, { value: 'Business', label: 'Business' }, { value: 'Previous', label: 'Previous' }];
const CONTACT_KINDS = [{ value: 'EMAIL', label: 'Email' }, { value: 'PHONE', label: 'Phone' }, { value: 'FAX', label: 'Fax' }];
const US_STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
/** Each is its own subsection of a person's Details, in this order; the address comes after them. */
const CONTACT_GROUPS = [{ kind: 'PHONE', label: 'Phone', what: 'Number' }, { kind: 'EMAIL', label: 'Email', what: 'Email address' }, { kind: 'FAX', label: 'Fax', what: 'Number' }];
const primaryFirst = <T extends { isPrimary: boolean }>(rows: T[]) => { const first = rows.find((r) => r.isPrimary) ?? rows[0]; return first ? [first, ...rows.filter((r) => r !== first)] : []; };
const blankContact = (kind: string): ContactPoint => ({ id: cid(), kind, value: '', label: '', isPrimary: false });
const blankAddr = (): Address => ({ id: cid(), kind: 'Home', line1: '', line2: '', city: '', state: '', zipCode: '', country: 'US', isPrimary: false });

const kindWord = (kinds: { value: string; label: string }[], kind: string) => kinds.find((k) => k.value === kind)?.label ?? kind;

/**
 * Where a person's contact details are managed, on their page: two cards under Details, each a table like
 * every other card's. Contact details lists phones, then emails, then faxes; each kind is named once and
 * set off from the next by a heavier rule, so the three read as separate groups in one table. Addresses is
 * the second card. A row has a pencil, which opens it in a small dialog, and a trash can, which deletes it
 * after asking (these rows belong to this person alone, so it is deletion and not unlinking). Which one is the
 * primary is a Yes/No column, set in the row's dialog.
 */
function ContactCards({ who: owner, quiet }: { who: Party; quiet: boolean }) {
  const who = owner as Person;
  type Editing = ({ is: 'address'; at: Address | null; v: Omit<Address, 'id'> } | { is: 'contact'; at: ContactPoint | null; v: Omit<ContactPoint, 'id'> }) & { touched?: boolean };
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);
  // A person still being created has no history to add to.
  const said = (text: string) => (quiet ? rerender() : log(who.id, text));
  const real = { addresses: who.addresses.filter((a) => !blankAddress(a)), contacts: CONTACT_GROUPS.flatMap((g) => who.contacts.filter((c) => c.kind === g.kind && c.value.trim())) };
  const word = (kind: string) => kindWord(CONTACT_KINDS, kind).toLowerCase();
  const a_ = (kind: string) => (word(kind) === 'email' ? 'an email' : `a ${word(kind)}`);
  const firstOfKind = (c: ContactPoint) => real.contacts.find((x) => x.kind === c.kind) === c;
  const actions = (what: string, edit: () => void, del: () => void) => (
    <span className="flex justify-end gap-1">
      <IconButton size="sm" variant="ghost" aria-label={`Edit ${what}`} title={`Edit ${what}`} onClick={edit}><Pencil className="h-4 w-4" aria-hidden /></IconButton>
      <IconButton size="sm" variant="ghost" aria-label={`Delete ${what}`} title={`Delete ${what}`} onClick={del}><Trash2 className="h-4 w-4" aria-hidden /></IconButton>
    </span>
  );
  const save = () => {
    if (!editing) return;
    if (editing.is === 'address') {
      const it = editing.at ?? { id: cid(), ...editing.v };
      if (editing.at) Object.assign(it, editing.v); else who.addresses.push(it);
      if (it.isPrimary || real.addresses.length === 0) who.addresses.forEach((a) => { a.isPrimary = a === it; });
      said(editing.at ? 'changed an address' : 'added an address');
    } else {
      const it = editing.at ?? { id: cid(), ...editing.v };
      const lone = !real.contacts.some((c) => c.kind === it.kind && c !== it);
      if (editing.at) Object.assign(it, editing.v); else who.contacts.push(it);
      if (it.isPrimary || lone) who.contacts.forEach((c) => { if (c.kind === it.kind) c.isPrimary = c === it; });
      said(`${editing.at ? 'changed' : 'added'} ${a_(it.kind)}`);
    }
    tidyContacts(who);
    setEditing(null);
  };
  const set = (change: object) => setEditing({ ...editing!, touched: true, v: { ...editing!.v, ...change } } as Editing);
  const box = (label: string, value: string, onChange: (v: string) => void, className = '') => (
    <div className={`flex flex-col gap-1 ${className}`}><span className="rp-label">{label}</span><Input aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} /></div>
  );
  const choose = (label: string, value: string, options: { value: string; label: string }[] | string[], onChange: (v: string) => void, className = '') => (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="rp-label">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((o) => (typeof o === 'string' ? <SelectItem key={o} value={o}>{o}</SelectItem> : <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}</SelectContent>
      </Select>
    </div>
  );
  const primaryBox = (what: string) => (
    <label className="col-span-6 flex items-center gap-2 text-sm text-gray-900"><Checkbox checked={editing!.v.isPrimary} onCheckedChange={(v) => set({ isPrimary: v === true })} />The primary {what}</label>
  );
  return (
    <>
      <div className="rp-grouped">
        <SectionCard<ContactPoint> title="Contact details" count={plural(real.contacts.length, 'entry', 'entries')} rows={real.contacts} showAll empty="No phone numbers, email addresses or fax numbers on file."
          rowId={(c) => (firstOfKind(c) ? 'group-start' : 'group-more')}
          action={{ label: 'Add phone, email or fax', icon: CirclePlus, onClick: () => setEditing({ is: 'contact', at: null, v: { kind: 'PHONE', value: '', label: '', isPrimary: false } }) }}
          columns={[
            // The kind is named once, on the first of its rows.
            { id: 'kind', header: 'Kind', cell: ({ row }) => (firstOfKind(row.original) ? <span className="font-medium">{kindWord(CONTACT_KINDS, row.original.kind)}</span> : '') },
            { id: 'value', header: 'Number or email', cell: ({ row }) => <span className="tabular-nums">{row.original.value}</span> },
            { id: 'label', header: 'Label', cell: ({ row }) => row.original.label || DASH },
            { id: 'primary', header: 'Primary', cell: ({ row }) => (row.original.isPrimary ? 'Yes' : 'No') },
            { id: 'actions', header: '', cell: ({ row: { original: c } }) => actions(word(c.kind), () => setEditing({ is: 'contact', at: c, v: { ...c } }),
              () => setRemoval({ verb: 'Delete', title: `Delete this ${word(c.kind)}?`, text: `${c.value} will be deleted from ${who.name || 'this record'}. This cannot be undone.`,
                run: () => { who.contacts.splice(who.contacts.indexOf(c), 1); tidyContacts(who); said(`deleted ${a_(c.kind)}`); } })) },
          ]} />
      </div>
      <SectionCard<Address> title="Addresses" count={plural(real.addresses.length, 'address', 'addresses')} rows={real.addresses} showAll empty="No addresses on file."
        action={{ label: 'Add address', icon: CirclePlus, onClick: () => setEditing({ is: 'address', at: null, v: { kind: 'Home', line1: '', line2: '', city: '', state: '', zipCode: '', country: 'US', isPrimary: false } }) }}
        columns={[
          { id: 'kind', header: 'Kind', cell: ({ row }) => <span className="font-medium">{row.original.kind}</span> },
          { id: 'street', header: 'Street', cell: ({ row }) => [row.original.line1, row.original.line2].filter(Boolean).join(', ') || DASH },
          { id: 'city', header: 'City', cell: ({ row }) => row.original.city || DASH },
          { id: 'state', header: 'State', cell: ({ row }) => row.original.state || DASH },
          { id: 'zip', header: 'Zip code', cell: ({ row }) => <span className="tabular-nums">{row.original.zipCode || DASH}</span> },
          { id: 'primary', header: 'Primary', cell: ({ row }) => (row.original.isPrimary ? 'Yes' : 'No') },
          { id: 'actions', header: '', cell: ({ row: { original: a } }) => actions('address', () => setEditing({ is: 'address', at: a, v: { ...a } }),
            () => setRemoval({ verb: 'Delete', title: `Delete this ${a.kind.toLowerCase()} address?`, text: `${[a.line1, a.city, a.state].filter(Boolean).join(', ') || 'It'} will be deleted from ${who.name || 'this record'}. This cannot be undone.`,
              run: () => { who.addresses.splice(who.addresses.indexOf(a), 1); tidyContacts(who); said('deleted an address'); } })) },
        ]} />
      <ConfirmRemove ask={removal} done={() => setRemoval(null)} />
      {editing?.is === 'address' ? (
        <PageDialog title={editing.at ? 'Edit address' : 'Add address'} onClose={() => setEditing(null)} dirty={Boolean(editing.touched)} footer={<Button onClick={save}>{editing.at ? 'Save' : 'Add address'}</Button>}>
          <div className="grid grid-cols-6 gap-3">
            {box('Street', editing.v.line1, (line1) => set({ line1 }), 'col-span-4')}
            {box('Apt, suite', editing.v.line2, (line2) => set({ line2 }), 'col-span-2')}
            {box('City', editing.v.city, (city) => set({ city }), 'col-span-2')}
            {choose('State', editing.v.state, US_STATES, (state) => set({ state }), 'col-span-2')}
            {box('Zip code', editing.v.zipCode, (zipCode) => set({ zipCode }), 'col-span-2')}
            {choose('Kind', editing.v.kind, ADDRESS_KINDS, (kind) => set({ kind }), 'col-span-2')}
            {primaryBox('address')}
          </div>
        </PageDialog>
      ) : null}
      {editing?.is === 'contact' ? (
        <PageDialog title={editing.at ? `Edit ${word(editing.at.kind)}` : 'Add phone, email or fax'} onClose={() => setEditing(null)} dirty={Boolean(editing.touched)} footer={<Button disabled={!editing.v.value.trim()} onClick={save}>{editing.at ? 'Save' : 'Add'}</Button>}>
          <div className="grid grid-cols-6 gap-3">
            {choose('Kind', editing.v.kind, CONTACT_KINDS, (kind) => set({ kind }), 'col-span-2')}
            {box(editing.v.kind === 'EMAIL' ? 'Email address' : 'Number', editing.v.value, (value) => set({ value }), 'col-span-2')}
            {box('Label, such as Work', editing.v.label, (label) => set({ label }), 'col-span-2')}
            {primaryBox(word(editing.v.kind))}
          </div>
        </PageDialog>
      ) : null}
    </>
  );
}

/** The notes part of a dialog form: those the record has, and any written here, which are kept on Save. */
function FormNotes({ id, added, setAdded }: { id: string; added: Note[]; setAdded: (n: Note[]) => void }) {
  const all = [...(notes[id] ?? []), ...added];
  return (
    <FormSection title="Notes" count={all.length ? plural(all.length, 'note', 'notes') : undefined}>
      <div className="rp-notes flex flex-col gap-3">
        <NoteComposer className="rp-compose" key={added.length} mentionCandidates={people.map((x) => ({ id: x.id, displayName: x.name }))}
          onSubmit={(body) => setAdded([...added, { id: 'n' + Date.now(), authorName: ME, createdAt: new Date().toISOString(), body: body as Doc }])} />
        {all.length ? <NoteThread notes={all} /> : null}
      </div>
    </FormSection>
  );
}
/** The documents part of a dialog form: those attached already, and files to upload on Save. */
function FormDocuments({ docs, targets, rows, setRows }: { docs: FileRow[]; targets: Target[]; rows: UploadRow[]; setRows: (r: UploadRow[]) => void }) {
  return (
    <FormSection title="Documents" count={docs.length ? plural(docs.length, 'document', 'documents') : undefined}>
      {docs.length ? (
        <ul className="mb-3 divide-y divide-gray-100 rounded-lg border border-gray-200">
          {docs.map((d, i) => (
            <li key={i} className="flex items-center gap-2 px-3 py-2 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-gray-500" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-gray-900">{d.name}</span>
              <span className="shrink-0 text-xs text-gray-500">{d.kind} · {d.to}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <UploadFields compact targets={targets} rows={rows} setRows={setRows} />
    </FormSection>
  );
}
const sameAs = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The form for a person or an organization as a dialog: the same fields and information as their page, in one
 * column, with one Save. Adding has a way to link an existing one at the top, and asks the role when there is
 * one to ask. Opened from a form not yet saved, what Save does here waits on that form (see Deferred).
 */
function PartyDialog({ what = 'person', existing, roles = [], on = 'policy', here = () => false, trail, saveLabel, onDeferred, onDone, onCancel }: {
  what?: 'person' | 'organization'; existing: Party | null; roles?: string[]; /** What the role is on: "policy" or "opportunity". */ on?: string;
  here?: (id: string) => boolean; trail?: Trail; saveLabel?: string;
  onDeferred?: (d: Deferred) => void; onDone: (who: never, role: string) => void; onCancel: () => void;
}) {
  const is = PARTY[what];
  const [draft] = useState<Party>(() => (existing ? (clonePerson(existing as Person) as Party) : is.make()));
  const [flat] = useState<Flat>(() => flatOf(draft, is.own));
  const [start] = useState<Flat>(() => ({ ...flat }));
  const [role, setRole] = useState(roles[0] ?? '');
  const [added, setAdded] = useState<Note[]>([]);
  const [rows, setRows] = useState<UploadRow[]>([]);
  const files = existing?.files ?? [];
  const targets: Target[] = [{ key: draft.id, kind: is.kind, label: is.self, files }];
  const save = () => {
    const who = existing ?? draft;
    const before = existing ? clonePerson(existing as Person) : null, hadFiles = files.length, hadNotes = (notes[who.id] ?? []).length;
    applyFlat(who, flat, is.own, is.unnamed);
    Object.assign(who, { files, updated: today() });
    if (!existing) is.list().push(who);
    commitUploads(rows, targets);
    if (added.length) (notes[who.id] ??= []).push(...added);
    const commit = () => { if (existing) log(who.id, `updated the ${is.noun}`); };
    const undo = () => {
      if (before) Object.assign(who, before); else is.list().splice(is.list().indexOf(who), 1);
      files.length = hadFiles;
      if (notes[who.id]) notes[who.id].length = hadNotes;
    };
    if (onDeferred) onDeferred({ undo, commit }); else commit();
    onDone(who as never, role);
  };
  return (
    <PageDialog title={existing ? `Edit ${existing.name}` : `Add ${is.noun}`} trail={trail} onClose={onCancel} dirty={!sameAs(flat, start) || added.length > 0 || rows.length > 0}
      footer={<Button disabled={!uploadsReady(rows)} onClick={save}>{saveLabel ?? (existing ? 'Save' : `Add ${is.noun}`)}</Button>}>
      {/* The role is about their place on the record they are being added to. It holds whether they are new
          or an existing one is linked, so it stands by itself, above both ways of choosing them. */}
      {!existing && roles.length ? (
        <div className="mb-3 flex w-56 flex-col gap-1">
          <span className="rp-label">Role on this {on}</span>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger aria-label={`Role on this ${on}`}><SelectValue /></SelectTrigger>
            <SelectContent>{roles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      ) : null}
      {existing ? null : <LinkExisting<Party> noun={is.noun} placeholder={is.search} search={is.find} lookalikes={is.like({ id: draft.id, name: flat.name })} line={is.line} here={(x) => here(x.id)} onUse={(x) => onDone(x as never, role)} />}
      <DetailsCard bare creating rec={flat as never} fields={is.fields()} />
      <FormNotes id={draft.id} added={added} setAdded={setAdded} />
      <FormDocuments docs={docsOn(files, is.self, [], [])} targets={targets} rows={rows} setRows={setRows} />
    </PageDialog>
  );
}
const PersonDialog = PartyDialog;

/**
 * The policy form as a dialog: the same fields and information as the policy's page, in one column, with one
 * Save that keeps everything in it (fields, people, roles, notes, documents) and a Cancel that keeps nothing.
 * Adding and editing are the same form; adding has a way to link an existing policy at the top.
 * A person on the policy is edited by stepping into their form in this dialog and back.
 */
function PolicyDialog({ existing, here = () => false, onUse, onDeferred, onDone, onCancel }: {
  existing: Policy | null; here?: (id: string) => boolean; onUse?: (p: Policy) => void; onDeferred?: (d: Deferred) => void; onDone: (p: Policy) => void; onCancel: () => void;
}) {
  const copy = (p: Policy): Policy => ({ ...p, roles: p.roles.map((r) => [...r] as [string, string]), riders: [...(p.riders ?? [])] });
  const [start] = useState<Policy>(() => (existing ? copy(existing) : newPolicy()));
  const [draft] = useState<Policy>(() => copy(start));
  const [added, setAdded] = useState<Note[]>([]);
  const [rows, setRows] = useState<UploadRow[]>([]);
  // The person form stepped into: someone on this policy, or a new one (null). Undefined: on the policy form.
  const [step, setStep] = useState<{ who: Person | null } | undefined>(undefined);
  // People made or changed from inside this form. They depend on it: kept when it is saved, taken back when it is cancelled.
  const [inner] = useState<Deferred[]>([]);
  const takeBack = () => [...inner].reverse().forEach((d) => d.undo());
  const files = existing?.files ?? [];
  const onIt = [...new Set(draft.roles.map((r) => r[0]))];
  const targets: Target[] = [{ key: draft.id, kind: 'policy', label: 'This policy', files }, ...onIt.map((id) => personTarget(person(id)))];
  const label = `Policy ${draft.number || draft.carrier || 'with no number'}`;
  const save = () => {
    const p = existing ?? draft;
    const before = existing ? copy(existing) : null, had = targets.map((t) => t.files.length), hadNotes = (notes[p.id] ?? []).length;
    Object.assign(p, draft, { files, updated: today() });
    if (!existing) policies.push(p);
    commitUploads(rows, targets);
    if (added.length) (notes[p.id] ??= []).push(...added);
    const commit = () => { inner.forEach((d) => d.commit()); if (existing) log(p.id, 'updated the policy'); };
    const undo = () => {
      if (before) Object.assign(p, before); else policies.splice(policies.indexOf(p), 1);
      targets.forEach((t, i) => { t.files.length = had[i]; });
      if (notes[p.id]) notes[p.id].length = hadNotes;
      takeBack();
    };
    // Opened from a form not yet saved, this policy waits on that form in turn.
    if (onDeferred) onDeferred({ undo, commit }); else commit();
    onDone(p);
  };
  const attached = docsOn(files, 'This policy', [], onIt);
  const details = <DetailsCard bare creating rec={draft as never} fields={POLICY_FIELDS} more={POLICY_MORE_FIELDS} />;
  const peopleOnIt = (
    <FormSection title="People" count={draft.roles.length ? plural(draft.roles.length, 'role', 'roles') : undefined} action={<ActionLink icon={CirclePlus} className="px-0" onClick={() => setStep({ who: null })}>Add person</ActionLink>}>
      {draft.roles.length === 0 ? <p className="text-sm text-gray-400">None yet.</p> : (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
          {draft.roles.map(([id, role], i) => (
            <li key={`${id}-${i}`} className="flex items-center gap-3 px-3 py-1.5 text-sm">
              <span className="min-w-0 flex-1 truncate text-gray-900">{person(id).name}</span>
              <Select value={role} onValueChange={(r) => { draft.roles[i] = [id, r]; rerender(); }}>
                <SelectTrigger aria-label={`Role of ${person(id).name}`} className="h-8 w-36"><SelectValue /></SelectTrigger>
                <SelectContent>{POLICY_ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
              <IconButton size="sm" variant="ghost" aria-label={`Edit ${person(id).name}`} title={`Edit ${person(id).name}`} onClick={() => setStep({ who: person(id) })}><Pencil className="h-4 w-4" aria-hidden /></IconButton>
              <IconButton size="sm" variant="ghost" aria-label={`Remove ${person(id).name} from this policy`} title={`Remove ${person(id).name} from this policy`} onClick={() => { draft.roles.splice(i, 1); rerender(); }}><Unlink className="h-4 w-4" aria-hidden /></IconButton>
            </li>
          ))}
        </ul>
      )}
    </FormSection>
  );
  const notesOnIt = <FormNotes id={draft.id} added={added} setAdded={setAdded} />;
  const documents = <FormDocuments docs={attached} targets={targets} rows={rows} setRows={setRows} />;
  // P2b The same four parts as tabs. All stay mounted, so what is typed in one is kept while another is open.
  const tabbed = useReview().p2 === 'b';
  const [tab, setTab] = useState('details');
  const tabs: [string, string, number, ReactNode][] = [
    ['details', 'Details', 0, details], ['people', 'People', onIt.length, peopleOnIt],
    ['notes', 'Notes', (notes[draft.id] ?? []).length + added.length, notesOnIt], ['documents', 'Documents', attached.length + rows.length, documents],
  ];
  // A file still missing its type or place holds Save back. In tabs that may be out of sight, so Save goes to it.
  const ready = uploadsReady(rows);
  return (
    <>
      {/* One dialog at a time: this one steps aside, with what was typed kept, while a person's form is open. */}
      <PageDialog title={existing ? `Edit policy ${existing.number || ''}` : 'Add policy'} hidden={Boolean(step)} onClose={() => { takeBack(); onCancel(); }}
        dirty={!sameAs(draft, start) || added.length > 0 || rows.length > 0 || inner.length > 0}
        footer={<Button disabled={!ready && (!tabbed || tab === 'documents')} onClick={() => (ready ? save() : setTab('documents'))}>{existing ? 'Save' : 'Add policy'}</Button>}>
        {existing || !onUse ? null : <LinkExisting<Policy> noun="policy" placeholder="Search policies by number, carrier or insured" search={findPolicies} lookalikes={policiesLike(draft)} line={policyLine} here={(p) => here(p.id)} onUse={onUse} />}
        {tabbed ? (
          <Tabs value={tab} onValueChange={setTab} className={existing ? '' : 'pt-3'}>
            <TabsList className="w-full">
              {tabs.map(([key, name, n]) => <TabsTrigger key={key} value={key} className="flex-1">{name}{n ? <>&nbsp;<TitleCount>{n}</TitleCount></> : null}</TabsTrigger>)}
            </TabsList>
            {tabs.map(([key, , , part]) => <TabsContent key={key} value={key} forceMount className="mt-4 min-h-[19rem] data-[state=inactive]:hidden"><InTab.Provider value>{part}</InTab.Provider></TabsContent>)}
          </Tabs>
        ) : <>{details}{peopleOnIt}{notesOnIt}{documents}</>}
      </PageDialog>
      {step ? (
        <PersonDialog existing={step.who} roles={step.who ? [] : POLICY_ROLES} saveLabel={step.who ? 'Save and go back' : 'Add to policy'}
          trail={[{ label: existing ? label : 'New policy', onSelect: () => setStep(undefined) }, { label: step.who ? step.who.name : 'New person' }]}
          onDeferred={(d) => inner.push(d)} onCancel={() => setStep(undefined)}
          onDone={(who, role) => { if (!step.who) draft.roles.push([who.id, role]); setStep(undefined); }} />
      ) : null}
    </>
  );
}

// ---------- the three record pages ----------
const OPP_FIELDS: Field[] = [
  { key: 'stage', label: 'Stage', options: STAGES.map((s) => s[1]) },
  { key: 'source', label: 'Source', options: SOURCES }, { key: 'type', label: 'Transaction Type', options: TYPES },
  { key: 'brand', label: 'Brand', options: BRANDS }, { key: 'submitted', label: 'Submitted on', kind: 'date' },
  { key: 'rush', label: 'Rush', kind: 'check' }, { key: 'redacted', label: 'Redacted', kind: 'check', readonly: true },
];
// A policy's Details: the fields that matter on nearly every policy, then everything else the Policies app
// holds on one, opened by "Show all fields". Labels are the app's own. One card, not two.
const POLICY_FIELDS: Field[] = [
  { key: 'carrier', label: 'Current carrier' }, { key: 'number', label: 'ID #' }, { key: 'face', label: 'Face Amount', kind: 'money' },
  { key: 'issueState', label: 'Policy Issue State' }, { key: 'issued', label: 'Issue Date', kind: 'date' }, { key: 'status', label: 'In Force Status', options: ['In force', 'Lapsed', 'Surrendered', 'Matured'] },
  { key: 'product', label: 'Subtype', readonly: true, onCreate: true, options: ['Universal Life', 'Whole Life', 'Term', 'Variable Universal Life', 'Indexed Universal Life'] }, { key: 'premium', label: 'Premium', kind: 'money' }, { key: 'recordStatus', label: 'Record Status', options: ['Verified', 'Unverified'] },
  { key: 'riders', label: 'Riders', kind: 'multi', wide: true, options: ['Waiver of Premium', 'Accelerated Death Benefit', 'Long-Term Care', 'Guaranteed Insurability', 'Child Term', 'Accidental Death'] },
];
const POLICY_MORE_FIELDS: FieldGroup[] = [
  { heading: 'Product', fields: [{ key: 'name', label: 'Product Name' }, { key: 'formNumber', label: 'Form Number' }, { key: 'policyType', label: 'Policy Type', readonly: true, onCreate: true, options: ['Life', 'Annuity'] }, { key: 'premiumMode', label: 'Premium Mode' }, { key: 'survivorship', label: 'Survivorship', kind: 'check' }, { key: 'convertible', label: 'Convertible', kind: 'check' }] },
  { heading: 'Values', fields: [{ key: 'deathBenefit', label: 'Death Benefit', kind: 'money' }, { key: 'cashValue', label: 'Cash Value', kind: 'money' }, { key: 'loanBalance', label: 'Loan Balance', kind: 'money' }, { key: 'currentDeathBenefit', label: 'Current Death Benefit', kind: 'money' }, { key: 'cashSurrenderValue', label: 'Cash Surrender Value', kind: 'money' }, { key: 'surrenderCharge', label: 'Surrender Charge', kind: 'money' }, { key: 'targetPremium', label: 'Target Premium', kind: 'money' }, { key: 'dbOption', label: 'Death Benefit Option' }, { key: 'guarantee', label: 'Guarantee' }] },
  { heading: 'Dates', fields: [{ key: 'effectiveDate', label: 'Effective Date', kind: 'date' }, { key: 'maturityDate', label: 'Maturity Date', kind: 'date' }, { key: 'lastPremium', label: 'Last Premium Payment', kind: 'date' }] },
  { heading: 'Rates and loans', fields: [{ key: 'currentRate', label: 'Current Rate' }, { key: 'loanRate', label: 'Loan Interest Rate' }, { key: 'capRate', label: 'Cap Rate' }, { key: 'floorRate', label: 'Floor Rate' }, { key: 'participationRate', label: 'Participation Rate' }, { key: 'dividendRate', label: 'Dividend Rate' }] },
  { heading: 'Surrender and conversion', fields: [{ key: 'surrenderStart', label: 'Surrender Period Start', kind: 'date' }, { key: 'surrenderEnd', label: 'Surrender Period End', kind: 'date' }, { key: 'conversionStart', label: 'Conversion Start', kind: 'date' }, { key: 'conversionEnd', label: 'Conversion Deadline Date', kind: 'date' }] },
  { heading: 'Other', fields: [{ key: 'mec', label: 'MEC', kind: 'check' }, { key: 'rop', label: 'ROP', kind: 'check' }, { key: 'tableRating', label: 'Table Rating' }, { key: 'gracePeriod', label: 'Grace Period (days)' }, { key: 'npn', label: 'NPN' }] },
];
// A person's Details are the person's own facts. Where they live and how to reach them is the Contact details card.
const PERSON_OWN_FIELDS: Field[] = [
  { key: 'name', label: 'Name' }, { key: 'dob', label: 'Date of birth', kind: 'date' }, { key: 'sex', label: 'Sex', options: ['Female', 'Male'] },
];
// On the page, Details also shows the primary phone, email, fax and address, condensed and to read only:
// they are changed in the Contact details and Addresses cards below, where there can be several of each.
const primaryAddress = (x: Person) => { const a = x.addresses.find((r) => r.isPrimary) ?? x.addresses[0]; return a && !blankAddress(a) ? [[a.line1, a.line2].filter(Boolean).join(', '), a.city, [a.state, a.zipCode].filter(Boolean).join(' ')].filter(Boolean).join(', ') : ''; };
/**
 * The dialog for a person or an organization asks for one phone, one email and one address: what is taken
 * down when they are first added. They become the primary ones. More, and a fax, are added on their own page.
 */
const DIALOG_CONTACT_FIELDS: Field[] = [
  { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' },
  { key: 'line1', label: 'Street', span2: true }, { key: 'line2', label: 'Apt, suite' },
  { key: 'city', label: 'City' }, { key: 'state', label: 'State', options: US_STATES }, { key: 'zipCode', label: 'Zip code' },
];
const ORG_OWN_FIELDS: Field[] = [
  { key: 'name', label: 'Legal Name', span2: true }, { key: 'kind', label: 'Kind', options: ORG_KINDS },
  { key: 'dba', label: 'DBA Name', span2: true }, { key: 'ein', label: 'EIN' },
];
type Party = Person | Org;
type Flat = Record<string, string> & { id: string };
const primaryOf = (x: Party, kind: string) => x.contacts.find((c) => c.kind === kind && c.isPrimary) ?? x.contacts.find((c) => c.kind === kind);
const flatOf = (x: Party, own: string[]): Flat => {
  const a = x.addresses.find((r) => r.isPrimary) ?? x.addresses[0];
  return { id: x.id, ...Object.fromEntries(own.map((k) => [k, ((x as Record<string, unknown>)[k] as string) ?? ''])), phone: primaryOf(x, 'PHONE')?.value ?? '', email: primaryOf(x, 'EMAIL')?.value ?? '', line1: a?.line1 ?? '', line2: a?.line2 ?? '', city: a?.city ?? '', state: a?.state ?? '', zipCode: a?.zipCode ?? '' };
};
/** What was typed in the dialog goes onto the record: its own facts, and its primary phone, email and address. */
const applyFlat = (x: Party, f: Flat, own: string[], unnamed: string) => {
  own.forEach((k) => { (x as Record<string, unknown>)[k] = f[k]; });
  x.name = f.name.trim() || unnamed;
  ([['PHONE', f.phone], ['EMAIL', f.email]] as const).forEach(([kind, value]) => {
    const at = primaryOf(x, kind);
    if (at) at.value = value; else if (value.trim()) x.contacts.push({ id: cid(), kind, value, label: '', isPrimary: true });
  });
  const a = x.addresses.find((r) => r.isPrimary) ?? x.addresses[0];
  const typed = { line1: f.line1, line2: f.line2, city: f.city, state: f.state, zipCode: f.zipCode };
  if (a) Object.assign(a, typed); else x.addresses.push({ id: cid(), kind: x.id.startsWith('OR') ? 'Business' : 'Home', country: 'US', isPrimary: true, ...typed });
  tidyContacts(x as Person);
};
/** What differs between the two: the words, the fields of their own, and where they are kept. */
const PARTY = {
  person: { noun: 'person', unnamed: 'Unnamed person', self: 'This person', kind: 'person' as const, own: ['name', 'dob', 'sex'], fields: () => [...PERSON_OWN_FIELDS, ...DIALOG_CONTACT_FIELDS], list: () => people as Party[], make: () => newPerson() as Party, search: 'Search people by name', find: (q: string) => findPeople(q) as Party[], like: (d: { id: string; name: string }) => peopleLike(d as Person) as Party[], line: (x: Party) => personLine(x as Person) },
  organization: { noun: 'organization', unnamed: 'Unnamed organization', self: 'This organization', kind: 'organization' as const, own: ['name', 'dba', 'kind', 'ein'], fields: () => [...ORG_OWN_FIELDS, ...DIALOG_CONTACT_FIELDS], list: () => orgs as Party[], make: () => newOrg() as Party, search: 'Search organizations by name', find: (q: string) => findOrgs(q) as Party[], like: (d: { id: string; name: string }) => orgsLike(d) as Party[], line: (x: Party) => orgLine(x as Org) },
};
const PERSON_FIELDS: Field[] = [
  ...PERSON_OWN_FIELDS,
  { key: 'primaryPhone', label: 'Phone', readonly: true, show: (_v, r) => phoneOf(r as never) || DASH },
  { key: 'primaryEmail', label: 'Email', readonly: true, show: (_v, r) => emailOf(r as never) || DASH },
  { key: 'primaryFax', label: 'Fax', readonly: true, show: (_v, r) => contactOf(r as never, 'FAX') || DASH },
  { key: 'primaryAddress', label: 'Address', readonly: true, wide: true, show: (_v, r) => primaryAddress(r as never) || DASH },
];
type OppPerson = { id: string; roles: string[]; via: ReactNode[]; direct: boolean };
function oppPeople(o: Opp): OppPerson[] {
  const rows = new Map<string, OppPerson>();
  const add = (id: string, role: string, key: string, via: ReactNode) => {
    const r = rows.get(id) ?? { id, roles: [], via: [] as ReactNode[], direct: false };
    if (key === 'opp') r.direct = true;
    if (!r.roles.includes(role)) r.roles.push(role);
    if (!r.via.some((v) => (v as { key?: string }).key === key)) r.via.push(<span key={key}>{r.via.length ? ', ' : ''}{via}</span>);
    rows.set(id, r);
  };
  o.policyIds.map(policy).forEach((p) => p.roles.forEach(([id, role]) => add(id, role, p.id, <PolicyLink p={p} />)));
  o.contacts.forEach(([id, role]) => add(id, role, 'opp', 'This opportunity'));
  return [...rows.values()];
}
/** Taking a linked record off this one: asked first on a saved record, since nothing is deleted but rows leave several cards. */
type Removal = { title: string; text: string; run: () => void; /** What the red button says: Remove for an unlink, Delete for a deletion. */ verb?: string };
const ConfirmRemove = ({ ask, done }: { ask: Removal | null; done: () => void }) => (
  <Modal open={ask !== null} onOpenChange={(open) => { if (!open) done(); }} size="sm" title={ask?.title ?? ''} description={ask?.text}
    footer={<><Button variant="outline" onClick={done}>Cancel</Button><Button variant="danger" onClick={() => { ask!.run(); done(); }}>{ask?.verb ?? 'Remove'}</Button></>} />
);

type PersonForm = { who: Person | null };

/**
 * P2a A linked policy, read beside the opportunity: what it is, its key fields, who is on it and which
 * opportunities it is on. Nothing is changed here; "Open full policy record" goes to its page for that. It dims and covers
 * the page area as PageDialog does, so the assistant stays visible and usable; a click on the dimmed page closes it.
 */
function PolicyPanel({ p, from, onClose }: { p: Policy; /** The opportunity it was opened from. */ from: string; onClose: () => void }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  // Closing plays the fade out first, then takes the panel away (150ms, as .rp-panel-out in overrides.css).
  const [closing, setClosing] = useState(false);
  const leave = () => { if (closing) return; setClosing(true); setTimeout(onClose, 150); };
  useEffect(() => {
    // Escape belongs to whatever is on top: a dialog, menu or popover open over the panel closes first.
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape' && ![...document.querySelectorAll<HTMLElement>('[role=dialog],[role=menu],[role=listbox]')].some((d) => d !== box.current && d.getClientRects().length)) leave(); };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  });
  const who = [...new Set(p.roles.map((r) => r[0]))];
  const on = opps.filter((o) => live(o) && o.policyIds.includes(p.id));
  const title = [insuredNames(insuredsOf(p)) || 'No insured yet', p.carrier].filter(Boolean).join(' · ');
  const heading = (text: string, count: string) => <h3 className="mb-1 mt-6 text-sm font-semibold text-gray-900">{text} <TitleCount>{count}</TitleCount></h3>;
  const row = 'flex items-baseline justify-between gap-4 py-2 text-sm';
  return createPortal(
    <div className={`absolute inset-0 z-40 flex justify-end overflow-hidden bg-black/50 ${closing ? 'rp-panel-out' : 'rp-panel-in'}`} onMouseDown={(e) => e.target === e.currentTarget && leave()}>
    <section ref={box} role="dialog" aria-label={`Policy ${p.number || 'with no number'}`} tabIndex={-1} className="flex h-full w-[420px] max-w-full flex-col border-l border-gray-200 bg-white shadow-lg outline-none">
      <div className="relative border-b border-gray-200 px-6 py-4 pr-12">
        <h2 className="text-lg font-semibold leading-snug text-gray-900">{title}</h2>
        <p className="mt-0.5 text-sm text-gray-600">{[p.number ? `Policy ${p.number}` : 'No policy number', p.status].filter(Boolean).join(' · ')}</p>
        <button type="button" aria-label="Close policy" className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100" onClick={leave}><X className="h-4 w-4" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-6 py-4">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          {POLICY_FIELDS.map((fl) => (
            <div key={fl.key} className={fl.wide ? 'col-span-2 min-w-0' : 'min-w-0'}>
              <dt className="text-xs font-medium text-gray-500">{fl.label}</dt>
              <dd className="mt-0.5 break-words text-sm text-gray-900">{shown(fl, (p as unknown as Record<string, unknown>)[fl.key], p as never)}</dd>
            </div>
          ))}
        </dl>
        {heading('People', plural(who.length, 'person', 'people'))}
        {who.length ? <ul className="divide-y divide-gray-100">{who.map((id) => <li key={id} className={row}><PersonLink id={id} /><span className="text-right text-gray-600">{p.roles.filter((r) => r[0] === id).map((r) => r[1]).join(', ')}</span></li>)}</ul>
          : <p className="text-sm text-gray-500">No one is on this policy yet.</p>}
        {heading('Opportunities', plural(on.length, 'opportunity', 'opportunities'))}
        <ul className="divide-y divide-gray-100">
          {on.map((o) => <li key={o.id} className={row}>{o.id === from ? <span className="text-gray-900">{o.id} (this one)</span> : <RecordLink href={`#/opportunities/${o.id}`}>{o.id}</RecordLink>}<span className="text-right text-gray-600">{o.stage}</span></li>)}
        </ul>
      </div>
      <div className="border-t border-gray-200 px-6 py-3">
        <Button className="w-full" onClick={() => { location.hash = `#/policies/${p.id}`; }}>Open full policy record<ArrowRight className="ml-2 h-4 w-4" aria-hidden /></Button>
      </div>
    </section>
    </div>,
    document.getElementById('page-layer')!,
  );
}

/**
 * P5 Where an opportunity is on its way from Qualified to Funded, under the record's header. Declined can come from any
 * stage, so it is not on the path: the path goes grey and the word stands beside it.
 * P5a: a row of arrows, as in the Figma Make prototype; choosing one asks first, then moves the opportunity there.
 * P5b: a thin line to read only; the stage is changed in Details.
 */
const PATH = STAGES.map((x) => x[1]).filter((x) => x !== 'Declined');
function StageBar({ o }: { o: Opp }) {
  const { p5 } = useReview();
  const [to, setTo] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const at = PATH.findIndex((x) => x === o.stage);
  // When the arrows do not fit and pan sideways, the current one is brought into view, again whenever the room changes
  // (the assistant opening, a smaller window).
  useEffect(() => {
    const bar = list.current;
    if (!bar) return;
    const show = () => {
      const now = bar.querySelector<HTMLElement>('[aria-current=step]')?.closest('li');
      if (now) bar.scrollLeft = now.offsetLeft - bar.offsetLeft - (bar.clientWidth - now.offsetWidth) / 2;
    };
    show();
    const room = new ResizeObserver(show);
    room.observe(bar);
    return () => room.disconnect();
  }, [o.stage, p5]);
  if (p5 === 'off') return null;
  const declined = o.stage === 'Declined' ? <span className="shrink-0 text-sm font-medium text-gray-900">Declined</span> : null;
  if (p5 === 'b') {
    return (
      <div className="flex items-start gap-4 pb-4">
        <ol aria-label="Stage" className="flex min-w-0 flex-1 gap-1">
          {PATH.map((x, i) => (
            <li key={x} aria-current={i === at ? 'step' : undefined} className={`min-w-0 flex-1 border-t-4 pt-1.5 text-xs ${i === at ? 'border-primary font-semibold text-gray-900' : i < at ? 'border-primary/40 text-gray-600' : 'border-gray-200 text-gray-600'}`}>
              {x}{i < at ? <span className="sr-only"> (done)</span> : null}
            </li>
          ))}
        </ol>
        {declined}
      </div>
    );
  }
  const move = () => {
    log(o.id, `changed Stage from ${o.stage} to ${to}`);
    o.stage = to!; o.updated = today();
    setAsking(false);
  };
  return (
    <div className="flex items-center gap-3 pb-4">
      <span className="shrink-0 text-sm font-medium text-gray-900">Stage</span>
      <ol ref={list} aria-label="Stage" className="rp-stages">
        {PATH.map((x, i) => (
          <li key={x} className={i === at ? 'rp-now' : i < at ? 'rp-done' : ''}>
            <button type="button" aria-current={i === at ? 'step' : undefined} aria-disabled={i === at || undefined} onClick={() => { if (i !== at) { setTo(x); setAsking(true); } }}>
              {i < at ? <Check className="h-3.5 w-3.5 shrink-0" aria-label="Done:" /> : null}{x}
            </button>
          </li>
        ))}
      </ol>
      {declined}
      <Modal open={asking} onOpenChange={setAsking} size="sm" title={`Move ${o.id} to ${to}?`} description={`It is at ${o.stage} now. The change is recorded in Activity.`}
        footer={<><Button variant="outline" onClick={() => setAsking(false)}>Cancel</Button><Button onClick={move}>Move to {to}</Button></>} />
    </div>
  );
}

/**
 * P7 What is still missing on an opportunity, in the look of the Figma Make "What's left" box, with a link on each line
 * to where it is put right. Nothing here stops a stage from being changed. The checks are Make's, for the data there is
 * here; an illustration is looked for on each policy, and an LE report and medical records on each insured.
 */
type Gap = { key: string; text: string; on?: string; action: string; run: () => void };
const GATED = ['Offer', 'Closing Package', 'Funded'];
function gapsOf(o: Opp, does: { edit: () => void; addPolicy: () => void; upload: (w: Want) => void }): Gap[] {
  const has = (files: FileRow[] | undefined, type: string) => (files ?? []).some((d) => d.kind === type);
  const file = (type: string, to: string, on?: string): Gap => ({ key: `${type}-${to}`, text: `${type} not uploaded`, on, action: 'Upload', run: () => does.upload({ type, to }) });
  return [
    ...(o.policyIds.length ? [] : [{ key: 'policy', text: 'No policy linked', action: 'Add', run: does.addPolicy }]),
    ...(o.source ? [] : [{ key: 'source', text: 'Source not set', action: 'Edit', run: does.edit }]),
    ...(o.type ? [] : [{ key: 'type', text: 'Transaction type not set', action: 'Edit', run: does.edit }]),
    ...(has(o.files, 'Authorization') ? [] : [file('Authorization', o.id)]),
    ...o.policyIds.map(policy).filter((p) => !has(p.files, 'Illustration')).map((p) => file('Illustration', p.id, policyTarget(p).label)),
    ...oppInsureds(o).map(person).flatMap((x) => ['LE report', 'Medical records'].filter((t) => !has(x.files, t)).map((t) => file(t, x.id, x.name))),
  ];
}
function WhatsLeft({ o, gaps }: { o: Opp; gaps: Gap[] }) {
  const [all, setAll] = useState(false);
  const next = PATH.slice(PATH.findIndex((x) => x === o.stage) + 1).find((x) => GATED.includes(x));
  return (
    <section aria-label="What's left" tabIndex={-1} className="rp-left overflow-hidden rounded-xl border border-warning bg-white outline-none">
      <div className="flex min-h-10 items-center gap-2 border-b border-warning/60 bg-warning-50 px-4 py-2">
        <TriangleAlert className="h-4 w-4 shrink-0 text-warning-700" aria-hidden />
        <h3 className="text-sm font-medium text-gray-900">What's left</h3>
        <span className="text-xs text-gray-600">{gaps.length} open{next ? ` · before ${next}` : ''}</span>
      </div>
      <ul className="divide-y divide-gray-200 px-4 text-sm text-gray-900">
        {(all ? gaps : gaps.slice(0, 5)).map((g) => (
          <li key={g.key} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0">{g.text}{g.on ? <span className="block text-xs text-gray-600">{g.on}</span> : null}</span>
            <Button variant="outline" size="sm" data-gap={g.key} aria-label={`${g.action}: ${g.text}${g.on ? `, ${g.on}` : ''}`} className="h-7 min-w-16 shrink-0 border-gray-400 px-2.5" onClick={g.run}>{g.action}</Button>
          </li>
        ))}
      </ul>
      {gaps.length > 5 ? <div className="border-t border-gray-200 px-2 py-1"><Button variant="ghost" size="sm" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${gaps.length}`}</Button></div> : null}
    </section>
  );
}

/** The first and last initials of a name (EW). */
const initialsOf = (name: string) => { const n = name.trim().split(/\s+/).filter(Boolean); return n.length ? (n[0][0] + (n.length > 1 ? n[n.length - 1][0] : '')).toUpperCase() : ''; };
/**
 * P6 An opportunity at a glance, in its header as in the Figma Make prototype: the face amount of its policies together,
 * each policy's amount and carrier (three at most), and how to reach the first insured. To read only.
 */
function OppSummary({ o }: { o: Opp }) {
  const pols = o.policyIds.map(policy);
  const total = pols.reduce((n, p) => n + (p.face || 0), 0);
  const insureds = oppInsureds(o);
  const first = insureds[0];
  const phone = first && phoneOf(person(first));
  const email = first && emailOf(person(first));
  const item = 'min-w-0 border-l border-gray-200 px-4';
  const term = 'text-xs font-medium text-gray-600';
  // Each part draws a rule at its left; the first on every line is cut off by the box, so it wraps cleanly.
  return (
    <div className="overflow-hidden">
      <dl className="-ml-[17px] flex flex-wrap gap-y-2">
        <div className={item}>
          <dt className={term}>Combined Face</dt>
          <dd className="tabular-nums text-gray-900">{total ? money(total) : DASH}</dd>
        </div>
        <div className={item}>
          <dt className={term}>Policies</dt>
          <dd className="text-gray-900">{plural(pols.length, 'policy', 'policies')}</dd>
          {pols.slice(0, 3).map((p) => <dd key={p.id} className="text-xs tabular-nums text-gray-600">{p.face ? money(p.face) : 'No face amount'} | {p.carrier || 'No carrier'}</dd>)}
          {pols.length > 3 ? <dd className="text-xs text-gray-600">+{pols.length - 3} more</dd> : null}
        </div>
        <div className={item}>
          {/* With more than one insured, whose phone and email these are. */}
          <dt className={`${term} truncate`}>Contact{insureds.length > 1 ? ` · ${person(first).name}` : ''}</dt>
          {phone ? <dd className="flex items-center gap-1.5 text-sm tabular-nums text-gray-600"><Phone className="h-3 w-3 shrink-0" aria-label="Phone:" />{phone}</dd> : null}
          {email ? <dd className="flex min-w-0 items-center gap-1.5 text-sm text-gray-600"><Mail className="h-3 w-3 shrink-0" aria-label="Email:" /><span className="truncate">{email}</span></dd> : null}
          {phone || email ? null : <dd className="text-sm text-gray-600">No contact details</dd>}
        </div>
      </dl>
    </div>
  );
}

/** P9 The opportunities the person has opened, whose rows are no longer bold on the list. A few start as opened, so the
 *  list shows both; opening one adds it until the page is reloaded. The app would keep this for each person. */
const OPENED = new Set(['O-1043', 'O-1039', 'O-1046', 'O-1047', 'O-1050']);
function OppRecord({ o, creating }: { o: Opp; creating?: Creating }) {
  useEffect(() => { if (!creating) OPENED.add(o.id); }, [o.id, creating]);
  const lead = oppInsureds(o)[0];
  const heading = useReview().p6 === 'on' ? {
    initials: lead ? initialsOf(person(lead).name) : '',
    line: [`Opportunity ${o.id}`, o.policyIds.some((id) => policy(id).survivorship) && 'Survivorship', o.source].filter(Boolean).join(' · '),
    summary: <OppSummary o={o} />,
  } : undefined;
  const pols = o.policyIds.map(policy);
  const onIt = (o.orgs ??= []);
  const docs = docsOn(o.files, 'This opportunity', pols, oppPeople(o).map((r) => r.id), [...new Set(onIt.map((r) => r[0]))]);
  // The dialog form open over the page: a policy (null: a new one) or a person.
  const [policyForm, setPolicyForm] = useState<{ p: Policy | null } | null>(null);
  const [personForm, setPersonForm] = useState<PersonForm | null>(null);
  const [orgForm, setOrgForm] = useState<{ g: Org | null } | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);
  // P2a The linked policy open in the side panel. Not while the opportunity is being created: a policy added
  // to a draft is still being filled in, and "Open full policy record" would leave the draft, so the dialog stays there.
  const panels = useReview().p2 === 'a' && !creating;
  const tagged = useReview().p10 === 'on';
  const [peek, setPeek] = useState<string | null>(null);
  // Closing gives the keyboard back to the link it was opened from, found again since the table redraws its cells.
  const closePeek = () => { const id = peek; flushSync(() => setPeek(null)); document.querySelector<HTMLElement>(`main a[data-peek="${id}"]`)?.focus(); };
  // While the opportunity is still being created there is nothing to confirm: the row just goes.
  const remove = (r: Removal) => (creating ? r.run() : setRemoval(r));
  const said = (text: string) => { if (!creating) log(o.id, text); else rerender(); };
  const targets: Target[] = [{ key: o.id, kind: 'opportunity', label: 'This opportunity', files: o.files }, ...pols.map((x) => policyTarget(x)), ...oppPeople(o).map((r) => personTarget(person(r.id))), ...[...new Set(onIt.map((r) => r[0]))].map((id) => orgTarget(org(id)))];
  // P7 The document being uploaded to fill a gap. Afterwards the keyboard goes back to its line, or to the box once the line is gone.
  const [want, setWant] = useState<Want | null>(null);
  const uploaded = () => {
    const key = want ? `${want.type}-${want.to}` : '';
    flushSync(() => setWant(null));
    (document.querySelector<HTMLElement>(`[data-gap="${key}"]`) ?? document.querySelector<HTMLElement>('.rp-left'))?.focus();
  };
  const showLeft = useReview().p7 === 'on' && !['Funded', 'Declined'].includes(o.stage);
  const left = (edit: () => void) => {
    const gaps = showLeft ? gapsOf(o, { edit, addPolicy: () => setPolicyForm({ p: null }), upload: setWant }) : [];
    return gaps.length ? <WhatsLeft o={o} gaps={gaps} /> : null;
  };
  const addPolicy = (p: Policy) => { o.policyIds.push(p.id); said(`added policy ${p.number || p.carrier || 'with no number'}`); setPolicyForm(null); };
  return (
    <RecordPage app="opportunities" crumb="Opportunities" title={oppTitle(o)} sub={`Opportunity ${o.id}`} noun="opportunity" label={o.id} rec={o} fields={OPP_FIELDS} docs={docs} creating={creating} heading={heading} banner={<StageBar o={o} />} left={left} targets={targets}>
      {want ? <UploadDialog targets={targets} want={want} onDone={uploaded} /> : null}
      <SectionCard<Policy> title="Policies" count={plural(pols.length, 'policy', 'policies')} action={{ label: 'Add policy', icon: CirclePlus, onClick: () => setPolicyForm({ p: null }) }} rows={pols} empty="No policies on this opportunity yet."
        columns={[
          { id: 'carrier', header: 'Carrier', cell: ({ row }) => row.original.carrier || DASH },
          { id: 'number', header: 'Policy #', cell: ({ row }) => <span className="inline-flex items-center gap-1.5">{panels ? (
            // Still a link to the policy's page, so opening it in a new tab works as it does anywhere else.
            <a href={`#/policies/${row.original.id}`} className={LINK} data-peek={row.original.id} aria-haspopup="dialog" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); setPeek(row.original.id); }}>{row.original.number || 'No policy number'}</a>
          ) : <PolicyLink p={row.original} />}{tagged ? <PolicyTags p={row.original} /> : null}</span> }, face,
          { id: 'insured', header: 'Insured', cell: ({ row }) => insuredNames(insuredsOf(row.original)) || DASH },
          { id: 'actions', header: '', cell: ({ row }) => rowActions('policy', 'opportunity', true, () => setPolicyForm({ p: row.original }), () => remove({
            title: `Remove policy ${row.original.number || row.original.carrier || 'with no number'} from this opportunity?`,
            text: 'The policy is not deleted. Its people and documents will no longer show on this opportunity.',
            run: () => { o.policyIds.splice(o.policyIds.indexOf(row.original.id), 1); said(`removed policy ${row.original.number || row.original.carrier || 'with no number'}`); },
          }), !panels) },
        ]} />
      <SectionCard<OppPerson> title="People" count={plural(oppPeople(o).length, 'person', 'people')} action={{ label: 'Add person', icon: CirclePlus, onClick: () => setPersonForm({ who: null }) }} rows={oppPeople(o)} empty="No one is connected to this opportunity yet."
        columns={[
          { id: 'name', header: 'Name', cell: ({ row }) => <PersonLink id={row.original.id} /> },
          { id: 'role', header: 'Role', cell: ({ row }) => <Roles roles={row.original.roles} /> },
          { id: 'via', header: 'Linked through', cell: ({ row }) => <span>{row.original.via}</span> },
          { id: 'phone', header: 'Phone', cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{phoneOf(person(row.original.id)) || DASH}</span> },
          // Someone who is here only through a policy is taken off on that policy, so they have no unlink.
          { id: 'actions', header: '', cell: ({ row }) => rowActions('person', 'opportunity', row.original.direct, () => setPersonForm({ who: person(row.original.id) }), () => remove({
            title: `Remove ${person(row.original.id).name} from this opportunity?`,
            // Someone also on a linked policy stays listed through it; only what was added here goes.
            text: row.original.via.length > 1 ? 'They are not deleted, and stay listed here through the policy they are on.' : 'They are not deleted.',
            run: () => { o.contacts = o.contacts.filter((c) => c[0] !== row.original.id); said(`removed ${person(row.original.id).name}`); },
          })) },
        ]} />
      <SectionCard<[string, string]> title="Organizations" count={plural(onIt.length, 'organization', 'organizations')} action={{ label: 'Add organization', icon: CirclePlus, onClick: () => setOrgForm({ g: null }) }} rows={onIt} empty="No organizations on this opportunity yet."
        columns={[
          { id: 'name', header: 'Name', cell: ({ row }) => <OrgLink id={row.original[0]} /> },
          { id: 'kind', header: 'Kind', cell: ({ row }) => org(row.original[0]).kind },
          { id: 'role', header: 'Role', cell: ({ row }) => <Roles roles={[row.original[1]].filter(Boolean)} /> },
          { id: 'phone', header: 'Phone', cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{phoneOf(org(row.original[0]) as never) || DASH}</span> },
          { id: 'actions', header: '', cell: ({ row }) => rowActions('organization', 'opportunity', true, () => setOrgForm({ g: org(row.original[0]) }), () => remove({
            title: `Remove ${org(row.original[0]).name} from this opportunity?`, text: 'The organization is not deleted.',
            run: () => { onIt.splice(onIt.indexOf(row.original), 1); said(`removed ${org(row.original[0]).name}`); },
          })) },
        ]} />
      <ConfirmRemove ask={removal} done={() => setRemoval(null)} />
      {panels && peek ? <PolicyPanel p={policy(peek)} from={o.id} onClose={closePeek} /> : null}
      {orgForm ? (
        <PartyDialog what="organization" existing={orgForm.g} roles={orgForm.g ? [] : ORG_ROLES} on="opportunity" here={(id) => onIt.some((r) => r[0] === id)} onCancel={() => setOrgForm(null)} onDeferred={creating && ((d) => creating.deferred.push(d))}
          onDone={(g: Org, role) => { if (!orgForm.g) { onIt.push([g.id, role]); said(`added ${g.name} as ${role}`); } else rerender(); setOrgForm(null); }} />
      ) : null}
      {policyForm ? (
        <PolicyDialog existing={policyForm.p} here={(id) => o.policyIds.includes(id)} onUse={addPolicy} onCancel={() => setPolicyForm(null)} onDeferred={creating && ((d) => creating.deferred.push(d))}
          onDone={(p) => (policyForm.p ? (rerender(), setPolicyForm(null)) : addPolicy(p))} />
      ) : null}
      {personForm ? (
        <PersonDialog existing={personForm.who} roles={personForm.who ? [] : OPP_ROLES} on="opportunity" here={(id) => o.contacts.some((c) => c[0] === id)} onCancel={() => setPersonForm(null)} onDeferred={creating && ((d) => creating.deferred.push(d))}
          onDone={(who, role) => { if (!personForm.who) { o.contacts.push([who.id, role]); said(`added ${who.name} as ${role}`); } setPersonForm(null); }} />
      ) : null}
    </RecordPage>
  );
}

function PolicyRecord({ p, creating }: { p: Policy; creating?: Creating }) {
  const mine = opps.filter((o) => live(o) && o.policyIds.includes(p.id));
  const docs = docsOn(p.files, 'This policy', [], [...new Set(p.roles.map((r) => r[0]))]);
  const [personForm, setPersonForm] = useState<PersonForm | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);
  const insured = insuredNames(insuredsOf(p));
  return (
    <RecordPage app="policies" crumb="Policies" title={[insured || 'No insured yet', p.carrier].filter(Boolean).join(' · ')} sub={p.number ? `Policy ${p.number}` : 'No policy number'} noun="policy" label={p.number || 'No policy number'}
      rec={p} fields={POLICY_FIELDS} more={POLICY_MORE_FIELDS} docs={docs} creating={creating}
      targets={[policyTarget(p, true), ...[...new Set(p.roles.map((r) => r[0]))].map((id) => personTarget(person(id)))]}>
      <SectionCard<[string, string]> title="People" count={plural(p.roles.length, 'role', 'roles')} action={{ label: 'Add person', icon: CirclePlus, onClick: () => setPersonForm({ who: null }) }} rows={p.roles} empty="No one is on this policy yet."
        columns={[
          { id: 'name', header: 'Name', cell: ({ row }) => <PersonLink id={row.original[0]} /> },
          { id: 'role', header: 'Role', cell: ({ row }) => row.original[1] },
          { id: 'dob', header: 'Date of birth', cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{person(row.original[0]).dob || DASH}</span> },
          // The next three are underwriting's, so they are an insured's alone.
          { id: 'age', header: 'Age at issue', cell: ({ row }) => (row.original[1] === 'Insured' && ageAtIssue(person(row.original[0]).dob, p.issued)) || DASH },
          { id: 'sex', header: 'Sex', cell: ({ row }) => (person(row.original[0]) as { sex?: string }).sex || DASH },
          { id: 'smoker', header: 'Smoker', cell: ({ row }) => (row.original[1] === 'Insured' && UNDERWRITING[`${p.id}:${row.original[0]}`]?.[0]) || DASH },
          { id: 'rating', header: 'Rating class', cell: ({ row }) => <span className="whitespace-nowrap">{(row.original[1] === 'Insured' && UNDERWRITING[`${p.id}:${row.original[0]}`]?.[1]) || DASH}</span> },
          { id: 'state', header: 'State', cell: ({ row }) => stateOf(person(row.original[0])) || DASH },
          { id: 'actions', header: '', cell: ({ row }) => rowActions('person', 'policy', true, () => setPersonForm({ who: person(row.original[0]) }),
            // On a policy still being created there is nothing to confirm: the row just goes.
            creating ? () => { p.roles.splice(row.index, 1); rerender(); } : () => setRemoval({
              title: `Remove ${person(row.original[0]).name} as ${row.original[1].toLowerCase()} on this policy?`, text: 'They are not deleted.',
              run: () => { const [who, role] = row.original; p.roles.splice(p.roles.indexOf(row.original), 1); log(p.id, `removed ${person(who).name} as ${role}`); },
            })) },
        ]} />
      {/* A policy being created is on no opportunity yet, so the card would only say so. */}
      {creating ? null : <SectionCard<Opp> title="Opportunities" count={plural(mine.length, 'opportunity', 'opportunities')} rows={mine} empty="This policy is not on any opportunity." columns={oppCardColumns} />}
      <ConfirmRemove ask={removal} done={() => setRemoval(null)} />
      {personForm ? (
        <PersonDialog existing={personForm.who} roles={personForm.who ? [] : POLICY_ROLES} onCancel={() => setPersonForm(null)} onDeferred={creating && ((d) => creating.deferred.push(d))}
          onDone={(who, role) => { if (!personForm.who) { p.roles.push([who.id, role]); if (!creating) log(p.id, `added ${who.name} as ${role}`); } rerender(); setPersonForm(null); }} />
      ) : null}
    </RecordPage>
  );
}

function PersonRecord({ p, creating }: { p: Person; creating?: Creating }) {
  const pols = policies.filter((pol) => live(pol) && pol.roles.some((r) => r[0] === p.id));
  const mine = opps.filter((o) => live(o) && (o.contacts.some((c) => c[0] === p.id) || oppInsureds(o).includes(p.id)));
  return (
    <RecordPage app="people" crumb="People" title={p.name} sub={[pols.length && plural(pols.length, 'policy', 'policies'), mine.length && plural(mine.length, 'opportunity', 'opportunities')].filter(Boolean).join(' · ') || 'Not on any policy or opportunity'} noun="person" label={p.name} rec={p} fields={PERSON_FIELDS} docs={docsOn(p.files ?? [], 'This person', [], [])} targets={[personTarget(p, true)]} creating={creating}>
      <ContactCards who={p} quiet={Boolean(creating)} />
      {/* A person being created is on nothing yet, so these two cards would only say so. */}
      {creating ? null : (
        <>
          <SectionCard<Policy> title="Policies" count={plural(pols.length, 'policy', 'policies')} rows={pols} empty="This person is not on any policy."
            columns={[
              { id: 'carrier', header: 'Carrier', cell: ({ row }) => row.original.carrier || DASH },
              { id: 'number', header: 'Policy #', cell: ({ row }) => <PolicyLink p={row.original} /> },
              { id: 'role', header: 'Role', cell: ({ row }) => row.original.roles.filter((r) => r[0] === p.id).map((r) => r[1]).join(', ') }, face,
            ]} />
          <SectionCard<Opp> title="Opportunities" count={plural(mine.length, 'opportunity', 'opportunities')} rows={mine} empty="This person is not on any opportunity." columns={oppCardColumns} />
        </>
      )}
    </RecordPage>
  );
}

// An organization's Details: its own facts, then its primary phone, email, fax and address to read only, as a person's.
const ORG_FIELDS: Field[] = [
  ...ORG_OWN_FIELDS,
  ...PERSON_FIELDS.filter((f) => f.key.startsWith('primary')).filter((f) => f.key !== 'primaryAddress'),
  PERSON_FIELDS.find((f) => f.key === 'primaryAddress')!,
];
function OrgRecord({ g, creating }: { g: Org; creating?: Creating }) {
  const mine = opps.filter((o) => live(o) && (o.orgs ?? []).some((r) => r[0] === g.id));
  return (
    <RecordPage app="organizations" crumb="Organizations" title={g.name} sub={mine.length ? plural(mine.length, 'opportunity', 'opportunities') : 'Not on any opportunity'} noun="organization" label={g.name}
      rec={g} fields={ORG_FIELDS} docs={docsOn(g.files ?? [], 'This organization', [], [])} targets={[orgTarget(g, true)]} creating={creating}>
      <ContactCards who={g} quiet={Boolean(creating)} />
      {/* An organization being created is on nothing yet, so this card would only say so. */}
      {creating ? null : (
        <SectionCard<Opp> title="Opportunities" count={plural(mine.length, 'opportunity', 'opportunities')} rows={mine} empty="This organization is not on any opportunity."
          columns={[...oppCardColumns.slice(0, 3), { id: 'role', header: 'Role', cell: ({ row }) => (row.original.orgs ?? []).filter((r) => r[0] === g.id).map((r) => r[1]).join(', ') }, oppCardColumns[3]]} />
      )}
    </RecordPage>
  );
}
const ORG_LIST: ListColumn<Org>[] = [
  { key: 'name', label: 'Legal Name', type: 'string', value: (g) => g.name, cell: (g) => <span className="font-medium"><OrgLink id={g.id} /></span> },
  { key: 'dba', label: 'DBA Name', type: 'string', value: (g) => g.dba },
  { key: 'kind', label: 'Kind', type: 'select', options: ORG_KINDS, value: (g) => g.kind },
  { key: 'ein', label: 'EIN', type: 'string', value: (g) => g.ein, cell: (g) => <span className="whitespace-nowrap tabular-nums">{g.ein || DASH}</span> },
  { key: 'place', label: 'City / State', type: 'string', value: (g) => { const a = g.addresses.find((r) => r.isPrimary) ?? g.addresses[0]; return a ? [a.city, a.state].filter(Boolean).join(', ') : ''; } },
  { key: 'phone', label: 'Phone', type: 'string', value: (g) => phoneOf(g as never), cell: (g) => <span className="whitespace-nowrap tabular-nums">{phoneOf(g as never) || DASH}</span> },
  { key: 'updated', label: 'Updated', type: 'date', value: (g) => g.updated ?? '', hidden: true },
];

/** Creating a record from its list: its page, open for typing. Saving makes it and opens it. */
function NewRecord({ app }: { app: string }) {
  const [draft] = useState<Opp | Policy | Person | Org>(() => (app === 'policies' ? newPolicy() : app === 'people' ? newPerson() : app === 'organizations' ? newOrg() : newOpp()));
  const noun = app === 'policies' ? 'policy' : app === 'people' ? 'person' : app === 'organizations' ? 'organization' : 'opportunity';
  const [deferred] = useState<Deferred[]>([]);
  const creating: Creating = {
    saveLabel: `Create ${noun}`,
    deferred,
    // Whatever was made through a dialog from this page goes with it.
    onCancel: () => { [...deferred].reverse().forEach((d) => d.undo()); location.hash = `#/${app}`; },
    onSave: () => {
      deferred.forEach((d) => d.commit());
      if (app === 'people' && !(draft as Person).name.trim()) (draft as Person).name = 'Unnamed person';
      if (app === 'people') tidyContacts(draft as Person);
      if (app === 'organizations') { const g = draft as Org; if (!g.name.trim()) g.name = 'Unnamed organization'; tidyContacts(g as never); }
      (app === 'policies' ? policies : app === 'people' ? people : app === 'organizations' ? orgs : opps).push(draft as never);
      (activity[draft.id] ??= []).unshift(act(ME, new Date().toISOString(), `created the ${noun}`, 'created'));
      location.hash = `#/${app}/${draft.id}`;
    },
  };
  return app === 'policies' ? <PolicyRecord p={draft as Policy} creating={creating} /> : app === 'people' ? <PersonRecord p={draft as Person} creating={creating} /> : app === 'organizations' ? <OrgRecord g={draft as Org} creating={creating} /> : <OppRecord o={draft as Opp} creating={creating} />;
}

// ---------- list pages ----------
/** A column a list can show, search, sort, filter by and export. */
type ListColumn<T> = { key: string; label: string; type: ColumnDefinition['type']; options?: string[]; value: (r: T) => string | number | boolean; cell?: (r: T) => ReactNode; hidden?: boolean; width?: number };
const OPERATORS = { number: ['=', '!=', '>', '<', '>=', '<='], string: ['ILIKE', 'NOT ILIKE', '=', 'IS EMPTY', 'IS NOT EMPTY'], date: ['=', '>', '<'], boolean: ['='], select: ['=', '!='] };
const asTime = (v: unknown) => { const t = String(v); const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t); return m ? new Date(+m[3], +m[1] - 1, +m[2]).getTime() : new Date(t).getTime(); };
function passes<T>(row: T, clause: QueryClause, cols: ListColumn<T>[]): boolean {
  if (clause.type === 'group') return clause.clauses.length === 0 || (clause.op === 'AND' ? clause.clauses.every((c) => passes(row, c, cols)) : clause.clauses.some((c) => passes(row, c, cols)));
  const col = cols.find((c) => c.key === clause.column);
  if (!col) return true;
  const v = col.value(row), want = clause.value;
  const a = col.type === 'date' ? asTime(v) : col.type === 'number' ? Number(v) : String(v).toLowerCase();
  const b = col.type === 'date' ? asTime(want) : col.type === 'number' ? Number(want) : String(want ?? '').toLowerCase();
  switch (clause.operator) {
    case '=': return a === b;
    case '!=': return a !== b;
    case '>': return a > b;
    case '<': return a < b;
    case '>=': return a >= b;
    case '<=': return a <= b;
    case 'ILIKE': return String(a).includes(String(b));
    case 'NOT ILIKE': return !String(a).includes(String(b));
    case 'IS EMPTY': return v === '';
    case 'IS NOT EMPTY': return v !== '';
    default: return true;
  }
}

/**
 * The one list every app uses: the count and New; then search, Filters, Columns and Export; then the table,
 * a line a row, 25 to a page, panning sideways when the chosen columns do not fit, with the first column held.
 * P1: a checkbox on every row and select-all for the page; while rows are ticked, a bar offers Export selected
 * and Delete (which asks first).
 */
const PAGE_SIZE = 25;
// The checkbox cells read the selection from context, so the table's cell renderers stay the same functions
// from render to render and a checkbox keeps keyboard focus after it is ticked.
type Picking = { picked: Set<string>; pick: (ids: string[], on: boolean) => void; pageIds: string[]; noun: string; nouns: string; /** P3 The row menu's two actions. */ edit: (id: string) => void; remove: (id: string) => void };
const PickContext = createContext<Picking | null>(null);
function PickAll() {
  const { picked, pick, pageIds, nouns } = useContext(PickContext)!;
  const n = pageIds.filter((id) => picked.has(id)).length;
  return <Checkbox aria-label={`Select all ${nouns} on this page`} checked={n === 0 ? false : n === pageIds.length ? true : 'indeterminate'} onCheckedChange={() => pick(pageIds, n !== pageIds.length)} />;
}
function PickOne({ id }: { id: string }) {
  const { picked, pick, noun } = useContext(PickContext)!;
  return <Checkbox aria-label={`Select ${noun} ${id}`} checked={picked.has(id)} onCheckedChange={(v) => pick([id], v === true)} />;
}
const pickCell = ({ row }: { row: { original: { id: string } } }) => <PickOne id={row.original.id} />;
/**
 * P3 The menu at the end of a list row. The platform's Actions menu is this menu under a labelled button; it has
 * no icon-only trigger, divider or red item, so this draws them, with the same surface, items and keys.
 */
type MenuItem = { label: string; icon: typeof Pencil; run: () => void; /** Red, below a divider. */ danger?: boolean };
function IconMenu({ label, trigger, items }: { label: string; trigger: ReactElement; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: { key: string; preventDefault: () => void }) => {
    const all = [...(menu.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]') ?? [])];
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === 'ArrowDown' ? (at + 1) % all.length : e.key === 'ArrowUp' ? (at <= 0 ? all.length - 1 : at - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault(); all[to].focus();
  };
  const item = 'relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-left text-sm outline-none hover:bg-gray-100 focus:bg-gray-100';
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{cloneElement(trigger, { 'aria-haspopup': 'menu', 'aria-label': label })}</PopoverTrigger>
      <PopoverContent align="end" className="w-40 overflow-hidden rounded-md border border-gray-200 bg-white p-0 shadow-md outline-none" onKeyDown={onKeyDown} onOpenAutoFocus={(e) => { e.preventDefault(); menu.current?.focus(); }}>
        <div ref={menu} role="menu" aria-label={label} tabIndex={-1} className="flex flex-col p-1 outline-none">
          {items.map((x, i) => (
            <Fragment key={x.label}>
              {x.danger && i ? <div role="separator" className="-mx-1 my-1 h-px bg-gray-200" /> : null}
              <button type="button" role="menuitem" tabIndex={-1} className={`${item} ${x.danger ? 'text-danger' : ''}`} onClick={() => { setOpen(false); x.run(); }}><x.icon className="mr-2 h-4 w-4" aria-hidden />{x.label}</button>
            </Fragment>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
function RowMenu({ id }: { id: string }) {
  const { edit, remove, noun } = useContext(PickContext)!;
  return (
    <IconMenu label={`Actions for ${noun} ${id}`} trigger={<IconButton size="sm" variant="ghost"><EllipsisVertical className="h-4 w-4" aria-hidden /></IconButton>}
      items={[{ label: 'Edit', icon: Pencil, run: () => edit(id) }, { label: 'Delete', icon: Trash2, danger: true, run: () => remove(id) }]} />
  );
}
/**
 * P3 Marks a list with the sides that have columns hidden under a held column (data-under-left, data-under-right),
 * so a held column wears its shadow only while something is beneath it. Set on the element, not in state: it
 * changes as the table is scrolled, and nothing else in the list needs to draw again for it.
 */
function useHeldShadows() {
  const list = useRef<HTMLDivElement>(null);
  const mark = () => {
    const pan = list.current?.querySelector('table')?.parentElement;
    if (!list.current || !pan) return;
    list.current.toggleAttribute('data-under-left', pan.scrollLeft > 1);
    list.current.toggleAttribute('data-under-right', pan.scrollLeft < pan.scrollWidth - pan.clientWidth - 1);
    // Where the strips go: the inner edge of each held column, and the table's own height without the pager.
    const from = pan.getBoundingClientRect().left + pan.clientLeft;
    const heads = pan.querySelectorAll('thead th');
    const name = heads[list.current.classList.contains('rp-pick') ? 1 : 0], menu = heads[heads.length - 1];
    if (!name) return;
    const put = (key: string, px: number) => list.current!.style.setProperty(key, `${px}px`);
    put('--held-height', pan.querySelector('table')!.offsetHeight);
    put('--held-left', name.getBoundingClientRect().right - from);
    put('--held-right', menu.getBoundingClientRect().left - from);
  };
  useEffect(mark);
  useEffect(() => {
    const watch = new ResizeObserver(mark); watch.observe(list.current!);
    const table = list.current!.querySelector('table'); if (table) watch.observe(table);
    return () => watch.disconnect();
  }, []);
  return { ref: list, onScrollCapture: mark };
}
const menuCell = ({ row }: { row: { original: { id: string } } }) => <span className="flex justify-end"><RowMenu id={row.original.id} /></span>;
function RecordList<T extends { id: string }>({ app, noun, nouns, rows: given, columns }: { app: string; noun: string; nouns: string; rows: T[]; columns: ListColumn<T>[] }) {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<QueryGroup[]>([]);
  const [shown, setShown] = useState(() => columns.filter((c) => !c.hidden).map((c) => c.key));
  const [sorting, setSorting] = useState<{ id: string; desc: boolean }[]>([]);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [confirming, setConfirming] = useState(false);
  const [, setDeletions] = useState(0);
  const { p1, p3 } = useReview();
  const selecting = p1 === 'on', menus = p3 === 'on';
  const held = useHeldShadows();
  // P3 The one row its menu asked to delete. Null: the delete is of the ticked rows.
  const [only, setOnly] = useState<T | null>(null);
  const rows = given.filter((r) => live(r as { deleted?: boolean }));
  const conditions = filters.reduce((n, g) => n + g.clauses.length, 0);
  const query = `${search}|${JSON.stringify(filters)}`;
  // A new search or filter is a new question: back to the first page, nothing ticked.
  useEffect(() => { setPage(0); setPicked(new Set()); }, [query]);
  useEffect(() => { if (!selecting) setPicked(new Set()); }, [selecting]);
  const found = rows.filter((r) => (!search.trim() || columns.some((c) => String(c.value(r)).toLowerCase().includes(search.trim().toLowerCase())))
    && (conditions === 0 || filters.filter((g) => g.clauses.length).some((g) => passes(r, g, columns))));
  const visible = shown.map((k) => columns.find((c) => c.key === k)!).filter(Boolean);
  // The list owns sorting and paging so it knows which rows are on screen for select-all.
  const by = sorting[0] && columns.find((c) => c.key === sorting[0].id);
  const sorted = !by ? found : [...found].sort((a, b) => {
    const x = by.value(a), y = by.value(b);
    const n = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
    return sorting[0].desc ? -n : n;
  });
  const at = Math.min(page, Math.max(0, Math.ceil(sorted.length / PAGE_SIZE) - 1));
  const onPage = sorted.slice(at * PAGE_SIZE, (at + 1) * PAGE_SIZE);
  const pick = (ids: string[], on: boolean) => setPicked((s) => { const n = new Set(s); ids.forEach((id) => (on ? n.add(id) : n.delete(id))); return n; });
  const chosen = sorted.filter((r) => picked.has(r.id));
  const exportCsv = (list: T[], name: string) => {
    const quote = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [visible.map((c) => quote(c.label)).join(','), ...list.map((r) => visible.map((c) => quote(c.value(r))).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `${name}.csv`; a.click();
  };
  const doomed = only ? [only] : chosen;
  const deleteChosen = () => {
    doomed.forEach((r) => { (r as { deleted?: boolean }).deleted = true; });
    pick(doomed.map((r) => r.id), false); setConfirming(false); setDeletions((n) => n + 1);
  };
  const tableColumns = useMemo((): ColumnDef<T, unknown>[] => [
    ...(selecting ? [{ id: 'select', enableSorting: false, header: PickAll, cell: pickCell as ColumnDef<T, unknown>['cell'] }] : []),
    ...shown.map((k) => columns.find((c) => c.key === k)!).filter(Boolean).map((c): ColumnDef<T, unknown> => ({ id: c.key, header: c.label, accessorFn: c.value, size: c.width,
      cell: ({ row }) => (c.cell ? c.cell(row.original) : c.type === 'boolean' ? (c.value(row.original) ? 'Yes' : 'No') : String(c.value(row.original)) || DASH) })),
    ...(menus ? [{ id: 'menu', enableSorting: false, header: () => <span className="sr-only">Actions</span>, cell: menuCell as ColumnDef<T, unknown>['cell'] }] : []),
  ], [shown, columns, selecting, menus]);
  return (
    <PickContext.Provider value={{ picked, pick, pageIds: onPage.map((r) => r.id), noun, nouns,
      edit: (id) => { editNext = id; location.hash = `#/${app}/${id}`; },
      remove: (id) => { setOnly(rows.find((r) => r.id === id)!); setConfirming(true); } }}>
    <div className="flex flex-col gap-3">
      <div>
        <span className="text-sm text-gray-600">{found.length === rows.length ? plural(rows.length, noun, nouns) : `${found.length} of ${plural(rows.length, noun, nouns)}`}</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SearchField className="min-w-[16rem] flex-1" placeholder={`Search ${nouns}...`} clearLabel={`Clear ${noun} search`} value={search} onChange={setSearch} />
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm"><ListFilter className="mr-1.5 h-4 w-4" />Filters{conditions ? ` (${conditions})` : ''}</Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[40rem] max-w-[90vw] p-3">
            <FilterBuilder columns={columns.map((c) => ({ key: c.key, label: c.label, type: c.type, options: c.options?.map((o) => ({ value: o, label: o })) }))} operators={OPERATORS} value={filters} onChange={setFilters} />
          </PopoverContent>
        </Popover>
        <Button type="button" variant="outline" size="sm" onClick={() => exportCsv(sorted, nouns)}><Download className="mr-1.5 h-4 w-4" />Export</Button>
        {/* P11 Columns is about the table, not about which rows are in it, so it sits at the table's right edge. */}
        <div className="ml-auto"><ColumnSelectorPopover columns={columns.map((c) => ({ key: c.key, label: c.label, type: c.type }))} value={shown} onChange={setShown} /></div>
      </div>
      {selecting && chosen.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5" role="region" aria-label="Selected rows">
          <span className="mr-1 text-sm font-medium text-gray-900">{chosen.length} selected</span>
          <Button type="button" variant="outline" size="sm" onClick={() => exportCsv(chosen, `${nouns}-selected`)}><Download className="mr-1.5 h-4 w-4" />Export selected</Button>
          <Button type="button" variant="outline" size="sm" className="text-danger" onClick={() => { setOnly(null); setConfirming(true); }}><Trash2 className="mr-1.5 h-4 w-4" />Delete</Button>
          <Tooltip label="Clear selection">
            <Button type="button" variant="ghost" size="sm" className="ml-auto px-2" aria-label="Clear selection" onClick={() => setPicked(new Set())}><X className="h-4 w-4" /></Button>
          </Tooltip>
        </div>
      )}
      <div {...held} className={`rp-list ${selecting ? 'rp-pick' : ''} ${menus ? 'rp-menu' : ''}`}>
        <DataTable<T> framed getRowTestId={app === 'opportunities' ? (r) => (OPENED.has(r.id) ? 'opp-opened' : 'opp-unopened') : undefined} sortIndicator="directional" data={onPage} sorting={{ state: sorting, onChange: (s) => { setSorting(s); setPage(0); } }}
          columns={tableColumns}
          pagination={{ pageSize: PAGE_SIZE, itemLabel: { singular: noun, plural: nouns }, controlled: { pageIndex: at, totalRows: sorted.length, onPageChange: setPage } }} />
      </div>
      <Modal open={confirming} onOpenChange={setConfirming} size="sm" title={only ? `Delete ${noun} ${columns[0].value(only) || 'with no number'}?` : `Delete ${plural(chosen.length, noun, nouns)}?`}
        description={deleteText(doomed.length)}
        footer={<>
          <Button variant="outline" onClick={() => setConfirming(false)}>Cancel</Button>
          <Button variant="danger" onClick={deleteChosen}>Delete</Button>
        </>} />
    </div>
    </PickContext.Provider>
  );
}
const numeric = (text: ReactNode) => <span className="whitespace-nowrap tabular-nums">{text}</span>;
const policyNumbers = (o: Opp) => o.policyIds.map((id) => policy(id).number || 'No policy number').join(', ');
/**
 * P4 An opportunity's policies on its list row: the first one's number, then "+1 more" when there are others, which
 * opens a short list of them all. A number leads where the review's P2 choice says: the side panel over the list (P2a),
 * otherwise the policy's page. Its tags follow it (P10).
 */
function PoliciesCell({ o }: { o: Opp }) {
  const panels = useReview().p2 === 'a';
  const [listing, setListing] = useState(false);
  const [peek, setPeek] = useState<Policy | null>(null);
  const box = useRef<HTMLSpanElement>(null);
  const opener = useRef<'first' | 'more'>('first');
  const pols = o.policyIds.map(policy);
  if (!pols.length) return <>{DASH}</>;
  const about = (p: Policy) => [p.carrier, p.product, money(p.face)].filter(Boolean).join(' · ');
  const link = (p: Policy, from: 'first' | 'more') => (
    // Still a link to the policy's page, so opening it in a new tab works as it does anywhere else.
    <a href={`#/policies/${p.id}`} className={`${LINK} tabular-nums`} data-from={from} aria-haspopup={panels ? 'dialog' : undefined}
      onClick={(e) => { if (!panels || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); opener.current = from; setListing(false); setPeek(p); }}>{p.number || 'No policy number'}</a>
  );
  // Closing the panel gives the keyboard back to what it was opened from: the number, or "+1 more".
  const closePeek = () => { flushSync(() => setPeek(null)); box.current?.querySelector<HTMLElement>(`[data-from="${opener.current}"]`)?.focus(); };
  return (
    <span ref={box} className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className="inline-flex items-center gap-1.5"><Tooltip label={about(pols[0])}>{link(pols[0], 'first')}</Tooltip><PolicyTags p={pols[0]} /></span>
      {pols.length > 1 ? (
        <Popover open={listing} onOpenChange={setListing}>
          <PopoverTrigger asChild>
            <button type="button" data-from="more" aria-label={`${pols.length - 1} more: all policies on ${o.id}`} className="rp-more rounded-sm text-xs text-gray-700 underline-offset-2 hover:underline">+{pols.length - 1} more</button>
          </PopoverTrigger>
          <PopoverContent align="start" collisionPadding={16} className="w-auto min-w-64 max-w-[90vw] p-3 outline-none" aria-label={`Policies on ${o.id}`} onCloseAutoFocus={(e) => { if (peek) e.preventDefault(); }}>
            <div className="mb-1 text-xs font-medium text-gray-500">{plural(pols.length, 'policy', 'policies')} on {o.id}</div>
            <ul className="divide-y divide-gray-100">
              {pols.map((p) => <li key={p.id} className="py-2 text-sm last:pb-0"><div className="flex items-center gap-1.5">{link(p, 'more')}<PolicyTags p={p} /></div><div className="mt-0.5 text-xs text-gray-600">{about(p)}</div></li>)}
            </ul>
          </PopoverContent>
        </Popover>
      ) : null}
      {panels && peek ? <PolicyPanel p={peek} from={o.id} onClose={closePeek} /> : null}
    </span>
  );
}
const OPP_LIST: ListColumn<Opp>[] = [
  { key: 'id', label: 'Opportunity', type: 'string', value: (o) => o.id, cell: (o) => <span className="font-medium tabular-nums"><RecordLink href={`#/opportunities/${o.id}`}>{o.id}</RecordLink></span> },
  { key: 'insured', label: 'Insured', type: 'string', value: (o) => insuredNames(oppInsureds(o)), cell: (o) => oppTitle(o) },
  { key: 'policies', label: 'Policies', type: 'string', value: policyNumbers, cell: (o) => <PoliciesCell o={o} /> },
  { key: 'stage', label: 'Stage', type: 'select', options: STAGES.map((x) => x[1]), value: (o) => o.stage },
  { key: 'type', label: 'Transaction Type', type: 'select', options: TYPES, value: (o) => o.type },
  { key: 'source', label: 'Source', type: 'select', options: SOURCES, value: (o) => o.source },
  { key: 'submitted', label: 'Submitted', type: 'date', value: (o) => o.submitted, cell: (o) => numeric(o.submitted || DASH) },
  { key: 'face', label: 'Face Amount', type: 'number', value: (o) => o.policyIds.reduce((n, id) => n + policy(id).face, 0), cell: (o) => numeric(money(o.policyIds.reduce((n, id) => n + policy(id).face, 0))) },
  { key: 'policyCount', label: 'Number of policies', type: 'number', value: (o) => o.policyIds.length, cell: (o) => numeric(o.policyIds.length), hidden: true },
  { key: 'brand', label: 'Brand', type: 'select', options: BRANDS, value: (o) => o.brand, hidden: true },
  { key: 'rush', label: 'Rush', type: 'boolean', value: (o) => o.rush, hidden: true },
  { key: 'created', label: 'Created', type: 'date', value: (o) => o.created ?? '', hidden: true },
];
// The same list before P4, for the review switcher: Policies is the count, after Face Amount.
const OPP_LIST_BEFORE_P4 = OPP_LIST.filter((c) => c.key !== 'policies').map((c) => (c.key === 'policyCount' ? { ...c, label: 'Policies', hidden: false } : c));
const POLICY_LIST: ListColumn<Policy>[] = [
  { key: 'number', label: 'Policy #', type: 'string', value: (p) => p.number, cell: (p) => <span className="font-medium tabular-nums"><PolicyLink p={p} /></span> },
  { key: 'insured', label: 'Insured', type: 'string', value: (p) => insuredNames(insuredsOf(p)) },
  { key: 'carrier', label: 'Carrier', type: 'string', value: (p) => p.carrier },
  { key: 'face', label: 'Face Amount', type: 'number', value: (p) => p.face, cell: (p) => numeric(money(p.face)) },
  { key: 'issueState', label: 'Policy Issue State', type: 'string', value: (p) => p.issueState ?? '' },
  { key: 'status', label: 'In Force Status', type: 'select', options: ['In force', 'Lapsed', 'Surrendered', 'Matured'], value: (p) => p.status },
  { key: 'product', label: 'Subtype', type: 'string', value: (p) => p.product },
  { key: 'recordStatus', label: 'Record Status', type: 'select', options: ['Verified', 'Unverified'], value: (p) => p.recordStatus ?? '' },
  { key: 'issued', label: 'Issue Date', type: 'date', value: (p) => p.issued, cell: (p) => numeric(p.issued || DASH), hidden: true },
  { key: 'premium', label: 'Premium', type: 'number', value: (p) => p.premium ?? 0, cell: (p) => numeric(money(p.premium ?? 0)), hidden: true },
];
const PERSON_LIST: ListColumn<Person>[] = [
  { key: 'name', label: 'Name', type: 'string', value: (x) => x.name, cell: (x) => <span className="font-medium"><PersonLink id={x.id} /></span> },
  { key: 'dob', label: 'Date of birth', type: 'date', value: (x) => x.dob, cell: (x) => numeric(x.dob || DASH) },
  { key: 'state', label: 'State', type: 'string', value: stateOf },
  { key: 'email', label: 'Email', type: 'string', value: emailOf },
  { key: 'phone', label: 'Phone', type: 'string', value: phoneOf, cell: (x) => numeric(phoneOf(x) || DASH) },
  { key: 'sex', label: 'Sex', type: 'select', options: ['Female', 'Male'], value: (x) => (x as { sex?: string }).sex ?? '', hidden: true },
  { key: 'created', label: 'Created', type: 'date', value: (x) => x.created ?? '', hidden: true },
];

// ---------- shell ----------
const APPS = [
  { id: 'policies', label: 'Policies', icon: FileText }, { id: 'people', label: 'People', icon: Users }, { id: 'organizations', label: 'Organizations', icon: Building2 }, { id: 'opportunities', label: 'Opportunities', icon: Folder },
];
// ---------- design review switcher (demo only) ----------
// Lets the person presenting the review flip each proposal between the prototype as it was ("Current") and the proposed design
// while the page stays where it is. The choice lives in the URL query (?p1=off), so a link or a reload keeps it.
// Not part of any proposal: leave this section out when a chosen option is handed over.
type Review = { p1: 'on' | 'off'; p2: 'off' | 'a' | 'b'; p3: 'on' | 'off'; p4: 'on' | 'off'; p5: 'off' | 'a' | 'b'; p6: 'on' | 'off'; p7: 'on' | 'off'; p8: 'on' | 'off'; p9: 'on' | 'off'; p10: 'on' | 'off' };
const REVIEW_DEFAULT: Review = { p1: 'on', p2: 'off', p3: 'on', p4: 'on', p5: 'a', p6: 'on', p7: 'on', p8: 'on', p9: 'on', p10: 'on' };
const REVIEW_ROWS: { key: keyof Review; label: string; options: [string, string][] }[] = [
  { key: 'p1', label: 'P1 Row selection on lists', options: [['off', 'Current'], ['on', 'Proposed']] },
  { key: 'p2', label: 'P2 Policy from an opportunity', options: [['off', 'Current'], ['a', 'P2a Panel'], ['b', 'P2b Tabs']] },
  { key: 'p3', label: 'P3 Row menu on lists', options: [['off', 'Current'], ['on', 'Proposed']] },
  { key: 'p4', label: 'P4 Policies column', options: [['off', 'Current'], ['on', 'Proposed']] },
  { key: 'p5', label: 'P5 Stage on an opportunity', options: [['off', 'Current'], ['a', 'P5a Arrows'], ['b', 'P5b Line']] },
  { key: 'p6', label: 'P6 Opportunity heading', options: [['off', 'Current'], ['on', 'Proposed']] },
  { key: 'p7', label: "P7 What's left", options: [['off', 'Current'], ['on', 'Proposed']] },
  { key: 'p8', label: 'P8 Table headings and links', options: [['off', 'Current'], ['on', 'Proposed']] },
  { key: 'p9', label: 'P9 Bold until opened', options: [['off', 'Current'], ['on', 'Proposed']] },
  { key: 'p10', label: 'P10 Badges', options: [['off', 'Current'], ['on', 'Proposed']] },
];
function readReview(): Review {
  const q = new URLSearchParams(location.search);
  const r = { ...REVIEW_DEFAULT };
  REVIEW_ROWS.forEach((row) => { const v = q.get(row.key); if (v && row.options.some(([o]) => o === v)) (r as Record<string, string>)[row.key] = v; });
  return r;
}
function writeReview(r: Review) {
  const q = new URLSearchParams(location.search);
  REVIEW_ROWS.forEach((row) => { if (r[row.key] === REVIEW_DEFAULT[row.key]) q.delete(row.key); else q.set(row.key, r[row.key]); });
  const search = q.toString();
  // A browser may refuse this for a page opened as a file; the switch itself still works.
  try { history.replaceState(null, '', `${location.pathname}${search ? `?${search}` : ''}${location.hash}`); } catch { /* keep the old address */ }
}
const ReviewContext = createContext<Review>(REVIEW_DEFAULT);
const useReview = () => useContext(ReviewContext);
// Where each proposal shows: the page its name in the menu opens, and what is outlined there for a moment. With "Current" chosen
// it is the same place without the proposal; where nothing stands in for it (P7), the page opens and nothing is outlined.
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(`main ${selector}`)];
const columnOf = (table: Element | null | undefined, heading: string) => {
  const at = [...(table?.querySelectorAll('th') ?? [])].findIndex((th) => th.textContent!.trim().startsWith(heading));
  return at < 0 ? [] : all(`:is(th, td):nth-child(${at + 1})`).filter((cell) => cell.closest('table') === table);
};
const cardOf = (title: string) => all('.rp-card').filter((card) => card.textContent!.startsWith(title));
const REVIEW_PLACES: Record<keyof Review, { on: 'list' | 'record'; find: (r: Review) => HTMLElement[] }> = {
  p1: { on: 'list', find: (r) => (r.p1 === 'on' ? all('.rp-pick :is(th, td):first-child') : all('.rp-list table')) },
  p2: { on: 'record', find: (r) => (r.p2 === 'b' ? cardOf('Policies') : columnOf(cardOf('Policies')[0]?.querySelector('table'), 'Policy #')) },
  p3: { on: 'list', find: (r) => (r.p3 === 'on' ? all('.rp-menu :is(th, td):last-child') : all('.rp-list table')) },
  p4: { on: 'list', find: () => columnOf(all('.rp-list table')[0], 'Policies') },
  p5: { on: 'record', find: (r) => (r.p5 === 'off' ? cardOf('Details') : all('[aria-label="Stage"]')) },
  p6: { on: 'record', find: () => all('header').slice(0, 1) },
  p7: { on: 'record', find: () => all('.rp-left') },
  p8: { on: 'list', find: () => all('.rp-list thead') },
  p9: { on: 'list', find: () => all('.rp-list tbody') },
  p10: { on: 'list', find: () => columnOf(all('.rp-list table')[0], 'Policies') },
};
const placeHash = (key: keyof Review) => {
  if (REVIEW_PLACES[key].on === 'list') return '#/opportunities';
  const open = opps.filter(live);
  return `#/opportunities/${(open.find((o) => o.id === 'O-1042') ?? open[0])?.id ?? ''}`;
};
function outlinePlace(key: keyof Review, review: Review) {
  document.querySelector('.rp-spot')?.remove();
  const found = REVIEW_PLACES[key].find(review);
  if (!found.length) return;
  // A list opens at its top, with its headings; only a column may need panning to. A part of a record is brought to the middle.
  if (REVIEW_PLACES[key].on === 'list') { document.querySelector('main')!.scrollTop = 0; if (found[0].tagName === 'TH') found[0].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  else found[0].scrollIntoView({ block: 'center', inline: 'nearest' });
  // One box around everything found, kept inside the part of the page that is on screen.
  const page = document.querySelector('main')!.getBoundingClientRect();
  const boxes = found.map((e) => e.getBoundingClientRect());
  const left = Math.max(page.left + 4, Math.min(...boxes.map((b) => b.left)) - 4), right = Math.min(page.right - 4, Math.max(...boxes.map((b) => b.right)) + 4);
  const top = Math.max(page.top + 4, Math.min(...boxes.map((b) => b.top)) - 4), bottom = Math.min(page.bottom - 4, Math.max(...boxes.map((b) => b.bottom)) + 4);
  const spot = document.createElement('div');
  spot.className = 'rp-spot';
  Object.assign(spot.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
  document.body.append(spot);
  const done = () => { spot.remove(); clearTimeout(timer); removeEventListener('wheel', done); removeEventListener('pointerdown', done); removeEventListener('hashchange', done); };
  const timer = setTimeout(done, 2500);
  addEventListener('wheel', done); addEventListener('pointerdown', done); addEventListener('hashchange', done);
}
function ReviewSwitcher({ value, onChange }: { value: Review; onChange: (r: Review) => void }) {
  const changed = REVIEW_ROWS.filter((row) => value[row.key] !== REVIEW_DEFAULT[row.key]).length;
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="h-7">Review{changed ? ` (${changed} changed)` : ''}<ChevronDown className="ml-1 h-4 w-4" /></Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-3">
        <div className="mb-2 text-xs text-gray-500">Design review: compare each proposal with the current prototype. Click a name to see where it is.</div>
        <div className="flex flex-col gap-2">
          {REVIEW_ROWS.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-3 text-sm text-gray-900">
              <a href={placeHash(row.key)} className="text-[color:var(--link)] underline underline-offset-2"
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; setOpen(false); setTimeout(() => outlinePlace(row.key, value), 250); }}>{row.label}</a>
              <Select value={value[row.key]} onValueChange={(v) => onChange({ ...value, [row.key]: v })}>
                <SelectTrigger aria-label={row.label} className="h-8 w-32"><SelectValue /></SelectTrigger>
                <SelectContent>{row.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
// ---------- end of design review switcher ----------

function route() { const [, app = 'opportunities', id] = location.hash.split('/'); return { app: APPS.some((a) => a.id === app) ? app : 'opportunities', id }; }
const ONE_OF: Record<string, string> = { opportunities: 'opportunity', policies: 'policy', people: 'person', organizations: 'organization' };
type Msg = { id: string; role: 'user' | 'assistant'; content: string };
const CHAT_START: Msg[] = [
  { id: 'm1', role: 'user', content: 'Which policies on O-1042 are still missing an in-force illustration?' },
  { id: 'm2', role: 'assistant', content: 'One of the two policies on **O-1042** has no illustration on file:\n\n- **JH-0093317** (John Hancock, $750,000.00) has no files at all.\n- **LN-4471802** (Lincoln National) has one, uploaded 12/01/2026.\n\nDo you want me to add a note asking the agent for it?' },
];
function App() {
  const [{ app, id }, setRoute] = useState(route);
  const [review, setReview] = useState(readReview);
  const changeReview = (r: Review) => { writeReview(r); setReview(r); };
  document.documentElement.toggleAttribute('data-p8', review.p8 === 'on'); // P8 and P9 are styling alone: see overrides.css
  document.documentElement.toggleAttribute('data-p9', review.p9 === 'on');
  const [, setTick] = useState(0);
  rerender = () => setTick((t) => t + 1);
  // The assistant panel: open or closed from the top bar, and as wide as it is dragged (280 to 600, as in the app).
  const [chatOpen, setChatOpen] = useState(false);
  const [narrow, setNarrow] = useState(false); // the sidebar, down to its icons
  const [chatWidth, setChatWidth] = useState(380);
  const [dragging, setDragging] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(CHAT_START);
  const clamp = (w: number) => Math.max(280, Math.min(600, w));
  const startResize = () => {
    setDragging(true);
    const move = (e: PointerEvent) => setChatWidth(clamp(innerWidth - e.clientX));
    const up = () => { setDragging(false); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  };
  useEffect(() => { const on = () => setRoute(route()); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  const o = app === 'opportunities' && opps.find((r) => r.id === id && live(r));
  const pol = app === 'policies' && policies.find((r) => r.id === id && live(r));
  const per = app === 'people' && people.find((r) => r.id === id && live(r));
  const og = app === 'organizations' && orgs.find((r) => r.id === id && live(r));
  return (
    <ReviewContext.Provider value={review}>
    <div className="flex h-screen flex-col overflow-hidden">
    {/* About the prototype, not part of the app: a strip of its own above the whole page, in a colour the app does not use for a bar. */}
    <div role="region" aria-label="About this prototype" className="rp-about flex h-9 shrink-0 items-center gap-2 px-4 text-sm">
      <span className="shrink-0 font-semibold">Design prototype</span>
      <span className="truncate">Made-up data. Nothing is saved.</span>
      <div className="ml-auto shrink-0"><ReviewSwitcher value={review} onChange={changeReview} /></div>
    </div>
    <div className="flex min-h-0 flex-1 overflow-hidden">
      {/* As the app's own sidebar (nav-sidebar.tsx): 264px open, 56px collapsed, the same button and the same movement. */}
      <aside className="relative flex h-full flex-col overflow-hidden motion-reduce:!transition-none" style={{ width: narrow ? 56 : 264, minWidth: narrow ? 56 : 264, transition: 'width 300ms ease-in-out, min-width 300ms ease-in-out', backgroundColor: 'var(--sidebar-color)' }}>
        <div className={`flex items-center pt-4 transition-[padding,gap] duration-300 ease-in-out ${narrow ? 'justify-center gap-0 px-0' : 'gap-2 px-4'}`}>
          <div className="h-6 shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-in-out" style={{ width: narrow ? 0 : 87, opacity: narrow ? 0 : 1 }}>
            <img src={logo} alt="Coventry" className="h-6 max-w-full object-contain object-left" />
          </div>
          <button type="button" aria-label={narrow ? 'Expand sidebar' : 'Collapse sidebar'} title={narrow ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setNarrow(!narrow)}
            className="flex size-6 shrink-0 items-center justify-center rounded text-[color:var(--sidebar-text)] opacity-50 transition-[margin,background-color] duration-300 ease-in-out hover:bg-secondary/10 hover:opacity-100" style={{ marginLeft: narrow ? 0 : 'auto' }}>
            <PanelLeftClose className="h-[18px] w-[18px]" />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden px-2 py-4">
          <nav className="flex flex-col gap-1">
            {APPS.map((a) => <NavItem key={a.id} icon={<a.icon />} active={a.id === app} collapsed={narrow} onClick={() => { location.hash = `#/${a.id}`; }}>{a.label}</NavItem>)}
          </nav>
        </div>
      </aside>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div id="page-layer" />
        <header className="flex h-14 shrink-0 items-center gap-3 px-6" style={{ borderBottom: '1px solid var(--border-divider)', backgroundColor: 'var(--bg-primary)' }}>
          <h1 className="truncate text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{APPS.find((a) => a.id === app)!.label}</h1>
          {/* P12 New is in the top bar on lists and records alike, as in the Figma Make prototype; not while one is being created. */}
          {id !== 'new' && <Button className="ml-auto" onClick={() => { location.hash = `#/${app}/new`; }}><Plus className="mr-1.5 h-4 w-4" />New {ONE_OF[app]}</Button>}
          {id !== 'new' && <div role="separator" aria-orientation="vertical" className="rp-divide h-6 w-px shrink-0" />}
          <Tooltip label={chatOpen ? 'Hide AI Assistant' : 'AI Assistant'}>
            <IconButton variant="outline" aria-label={chatOpen ? 'Hide AI Assistant' : 'Open AI Assistant'} className={`h-8 w-8 shrink-0 rounded-full ${id === 'new' ? 'ml-auto' : ''}`} onClick={() => setChatOpen(!chatOpen)}>
              <AssistantMark className="h-4 w-4" />
            </IconButton>
          </Tooltip>
        </header>
        <main className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain px-6 py-4" key={`${app}/${id}`}>
          {id === 'new' ? <NewRecord app={app} /> : o ? <OppRecord o={o} /> : pol ? <PolicyRecord p={pol} /> : per ? <PersonRecord p={per} /> : og ? <OrgRecord g={og} />
            : app === 'opportunities' ? <RecordList<Opp> key={`p4-${review.p4}`} app={app} noun="opportunity" nouns="opportunities" rows={opps.filter(live)} columns={review.p4 === 'on' ? OPP_LIST : OPP_LIST_BEFORE_P4} />
            : app === 'policies' ? <RecordList<Policy> app={app} noun="policy" nouns="policies" rows={policies.filter(live)} columns={POLICY_LIST} />
            : app === 'organizations' ? <RecordList<Org> app={app} noun="organization" nouns="organizations" rows={orgs.filter(live)} columns={ORG_LIST} />
            : <RecordList<Person> app={app} noun="person" nouns="people" rows={people.filter(live)} columns={PERSON_LIST} />}
        </main>
      </div>
      <ChatPanel mode="side" messages={messages as never} connection="connected" assistantName="Assistant" conversationTitle="Whitfield pricing questions" conversationId="c1"
        onSend={(content: string) => setMessages((m) => [...m, { id: 'u' + m.length, role: 'user', content }, { id: 'a' + m.length, role: 'assistant', content: 'This is a design prototype, so the assistant does not answer here.' }])}
        onUploadFiles={async () => []} onClear={() => setMessages([])} onOpenConversation={() => {}} onConversationRenamed={() => {}}
        onClose={() => setChatOpen(false)} width={chatWidth} collapsed={!chatOpen} dragging={dragging} onResizeStart={startResize} onNudgeWidth={(d: number) => setChatWidth((w) => clamp(w + d))} />
    </div>
    </div>
    </ReviewContext.Provider>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
