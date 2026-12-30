# Record page prototype: what differs from the app today

Open `index.html`. To change it, edit `src/main.tsx` (layout and made-up data) or
`src/overrides.css` (component changes), then run `node build.mjs`.

The prototype is built from the platform's real design-system components. Everything
below is a deliberate difference from UAT, kept as a list so each can become a ticket.

## Layout decisions (apply to Opportunities, Policies and People)

| # | Decision | Status |
|---|----------|--------|
| L1 | Record page is two columns, about 2/3 and 1/3 | Agreed for now |
| L2 | Narrow column is the same on every record: Notes, Documents, then Activity (Documents moved there 12-17) | Agreed |
| L3 | Wide column is stacked cards on one scrolling page, no tabs | Agreed |
| L4 | Header is the name, the number under it, and an Actions menu; no avatar, chips or statistics | Agreed for now |
| L5 | Stage is a dropdown field in the Details card; no stage bar or header control | Agreed for now |
| L6 | Opportunity People card lists everyone connected, with roles; an Agent role is coming | Agreed |
| L7 | Closing a deal has no special treatment | Agreed for now |
| L9 | Breadcrumb names the record by its number (Opportunities / O-1042), not the insured's name | Agreed |
| L10 | Coloured pills are everywhere or nowhere, and the choice is nowhere. A stage is a plain word on the list, in Details, in its dropdown and on a policy's or person's Opportunities card. Rush is a plain Yes/No field and a list column that is off by default | Agreed |
| L11 | The page is designed with the assistant panel open: the two columns follow the page's own width and become one column (Notes and Activity underneath) below 900px | Agreed |
| L12 | The card is called Documents, not Files, and lists every document connected to the record with an "Attached to" column: its own, plus those on linked policies and people (an LE report is on a person, a policy contract on a policy) | Agreed |
| L13 | A form looks like the record it makes. Creating a policy, person or opportunity is that record's own page in a fill-in state: the same cards in the same places, Details open for typing, Notes and Documents on the right, no Activity, cards that would be empty by definition left out, and Cancel and Create in the header. "New" on each list opens it | Agreed |
| L14 | Each record has a page and a dialog version. They draw on the same fields and information and display them differently: the page is two columns of cards; the dialog is one column of plain sections (Details, People, Notes, Documents) with no cards. Add policy, Add person and the row pencils open the dialog over the record you are on. A dialog shows only what can be changed there, so it has no Opportunities card and no Activity | Agreed |
| L15 | Every dialog is one form with one Save and one Cancel at the bottom, the same for add and edit. Save keeps everything in it (fields, people added or removed, roles, notes, documents); Cancel keeps nothing, and asks "Discard what you have entered?" if something was typed. Adding has "Link an existing one instead" at the top | Agreed |
| L25 | One dialog at a time, one level deep. From the policy form, a person is edited or added by stepping into the person form in the same dialog, with a trail (Policy LN-4471802 > Harold Whitfield); Back or Save returns to the policy form with what was typed kept. The person form steps into nothing further | Agreed |
| L16 | A policy's page title is the insured and the carrier (Eleanor Whitfield and Harold Whitfield · Lincoln National), with the policy number under it; today it is the product name with a status badge | Agreed |
| L17 | One Details card per record, never two. A record with many fields shows a short fixed set of key fields and "Show all N fields" opens the rest in place under small headings; empty fields show a dash and keep their place. Policy key fields: carrier, ID #, face amount, issue state, issue date, in force status, subtype, premium, record status, riders | Agreed |
| L19 | Created and Updated are not fields in a card, not in the header (too prominent) and not a loose line in the column. They are the foot of the Activity card on every record | Agreed |
| L18 | On a policy, riders are a field at the foot of Policy Details, not a card of their own (in edit: a one-line control that opens a checklist); People and Opportunities follow the details cards | Agreed |
| L20 | The People card on a policy shows underwriting facts as columns: Name, Role, Date of birth, Age at issue, Sex, Smoker, Rating class, State. The last four of those are an insured's only; others show a dash | Agreed |
| L21 | Unlinking on a saved record asks first ("Remove policy LN-4471802 from this opportunity? The policy is not deleted..."), with Cancel and Remove. While a record is still being created the row just goes | Agreed |
| L22 | Upload asks, for each file, its type and the record to attach it to. The type decides which records are offered: an LE report or medical records go on a person, a policy document or illustration on a policy, the rest on any record. With no such record there, the file cannot be uploaded until one is added | Agreed |
| L23 | Clicking a document opens it in a new browser tab, in the browser's own viewer | Agreed |
| L24 | A title made of insureds shows at most two names, then "and N more" (Ruth Abernathy, Eleanor Whitfield and 2 more), in the order of the policies | Agreed |
| L26 | A record made or changed through a dialog depends on the form it was opened from being saved. A person added or edited inside the policy dialog is kept only when the policy is saved; a policy or person added from a new-record page is kept only when that page is created. Cancel takes all of it back | Agreed |
| L27 | One list page for all three apps: the count and New; then search, Filters, Columns and Export; then the table, a line a row, 25 to a page, panning sideways with the first column held. No saved views, "mine" or team tabs, bulk actions, merge or read/unread for now | Trying it |
| L28 | A person's Details shows their primary phone, email, fax and address, condensed, to read only (they stay as text when Details is edited). They are managed in two cards below: Contact details, one table listing phones, then emails, then faxes, each kind named once and set off by a heavier rule; and Addresses. Rows have a pencil (opens a small dialog) and a trash can (deletes after asking); Primary is a Yes/No column, set in the row's dialog, never a star | Agreed |
| L29 | Under a person's name, where a policy or opportunity shows its number, is a count of what they are connected to: "2 policies · 1 opportunity". Zeros are left out ("2 opportunities"); with nothing at all it reads "Not on any policy or opportunity" | Agreed |
| L30 | Organizations are a fourth app, built like People: a list, a record page (Details with Legal Name, Kind, DBA Name, EIN and the primary phone, email, fax and address to read only; Contact details and Addresses cards; an Opportunities card; Notes, Documents, Activity), a new-record page and a dialog. An opportunity has an Organizations card (Name, Kind, Role, Phone) with Add organization, a pencil and an unlink, working as People does. An organization's documents show on the opportunity's Documents card | Built, to be reviewed |
| L8 | Delete is in the header Actions menu, with a confirmation, on all three record types | Agreed (menu vs button not confirmed) |

## Component changes (to ticket against the design system or shared panels)

| # | Component | Today | In the prototype |
|---|-----------|-------|------------------|
| C1 | Card on a record page | Two looks: section cards have a 20px title, a rule under it, 24px padding and a 12px radius; Notes and Activity have an 18px title, no rule | One card for every block: 16px title, rule under it, 16px padding, 8px radius, optional count and action in the header |
| C2 | Record page spacing | 24px between cards, 16px above and below the header | 16px between cards, tighter header |
| C3 | DataTable inside a card | Draws its own rounded border inside the card; 12px row padding, 40px header | No border of its own; 6px row padding, 32px header |
| C4 | Note composer | Toolbar (three rows in a narrow column) and a 96px editor always shown | One line until clicked into; toolbar, taller editor and the Add note button appear while writing |
| C5 | Note bubble | 12px padding | 8px by 12px |
| C6 | Activity timeline | 24px between entries | 10px |
| C7 | Empty state inside a card | Centred text in a dashed box | A plain grey line |
| C8 | Details fields | Two columns | Three columns on a wide screen |
| C10 | Details edit form | Different layout from the read view; fields that cannot be edited disappear; the card grows for taller controls and a Save/Cancel footer | Same grid as the read view, every field in the same place; controls are 28px, the height of a text row, so the card does not change size; Save and Cancel replace Edit in the card header |
| C11 | Select, DatePicker, Input | 40px tall | A 28px compact size for editing in place |
| C12 | Card header | Height follows its content | Fixed 40px, so swapping Edit for Save/Cancel does not move anything |
| C13 | Row actions on a linked record | Policy row: people icon, pencil, red trash can | No people icon (the People card covers it); pencil kept; the trash can becomes a grey unlink icon with the tooltip "Remove policy from this opportunity", because it unlinks and deletes nothing |
| C14 | Row actions on the opportunity People card | Contacts table has its own actions; people on policies are a separate read-only table | One table: pencil on every row (opens the person's own form and returns); unlink only on people added directly to the opportunity, none on people who are there through a policy |
| C15 | Dialog | Modal covers the whole window, assistant included, and traps the keyboard | A page dialog that covers only the page area, so the assistant panel stays visible and usable while a form is open; it asks before discarding typed work |
| C18 | Form section | None | The dialog's plain section: a small heading, an optional count and action, a rule between sections |
| C16 | Documents list | A table (Files tab) | In the narrow column, two lines a document: the name, then type, what it is attached to and the date |
| C17 | Tables in a card | Columns squeeze and text wraps onto several lines | Rows are always one line. If the columns do not fit, the table pans sideways; the first column (the name) is held at the left and the row's action icons float at the right edge. Applies to every table on a record page |
| C19 | List pages | Three different lists; Opportunities has no filters on screen | One layout built from existing parts: SearchField, FilterBuilder in a popover, ColumnSelectorPopover, an Export button, DataTable with paging |
| C20 | Addresses and contact points on a person's page | One panel ("Addresses and contact points") of address cards and contact rows with text buttons and small forms that open in place | Primaries shown read-only in Details; two standard table cards below, Contact details and Addresses, with icon row actions and small dialogs |
| C25 | Grouped rows in a table | None | A table whose rows fall into groups (phones, emails, faxes) names each group once and draws a heavier rule above each group after the first |
| C21 | Form controls in a dialog | Mixed: 40px inputs with dark 14px labels from some components, 28px controls with grey 12px labels from others | One style: 12px grey labels and 32px controls throughout |
| C22 | Entering contact details in the person dialog | Separate small forms, each with its own Add and Cancel | The dialog asks for one phone, one email and one address, as ordinary fields in its Details section. They are the person's primary ones; more, and a fax, are added on the person's page. Editing a person in the dialog changes those primary ones and leaves the rest alone | Trying it |
| C23 | Date picker | Its text box cannot shrink, so in a narrow column the calendar icon is pushed out through the edge of the box | The text box gives way and the icon stays inside |
| C24 | Dialog forms | Rules between sections, framed boxes around the link-existing search and each address, a large drop zone, counts of zero | Sections separated by space alone; the link-existing search is one box with a search icon; an address is held together by a soft tint; the drop zone is one line; zero counts are not shown |
| C9 | Notes panel title | "Notes" | "Notes" with a count, like the other cards |

## New behaviour (not in the app or not supported by the backend today)

| # | What | Note |
|---|------|------|
| N1 | "Show all N" on a card with more than five rows | New |
| N2 | Activity lines say what changed, with old and new values | Backend does not record values today |
| N3 | Links between records open in the same tab | People links open a new tab today |
| N4 | Delete on screen for opportunity, policy and person | Backend soft delete exists for opportunities; permission-gated |
| N5 | Agent role on an opportunity | New role needed |
| N6 | Match-while-typing on the policy form | People form has it today; policies do not |
| N8 | A policy can be saved with no Product Type or Subtype, and the type can be set later while it is empty | Backend requires both at creation today and cannot change them afterwards |
| N7 | Finding out later that a policy duplicates an existing one (merge) | Not designed; open |

## Proposed in the design review

Proposals from the design review against the Figma Make prototype. Each is shown working in this copy, for
Justin to accept, change or turn down. Numbered P so they don't collide with the L, C and N numbering.

The **Review** menu in the top bar switches each proposal between Current (the prototype without it) and Proposed, for
presenting and comparing. The choice is kept in the address (`index.html?p1=off`, `index.html?p2=a`), so a link opens on it.
The menu is demo only and not a proposal itself; its code is the marked "design review switcher" section
of `src/main.tsx`.

| # | Proposal | Why | Reference | Conflicts with | Status |
|---|----------|-----|-----------|----------------|--------|
| P1 | Every list (Opportunities, Policies, People, Organizations) has a checkbox on each row and a select-all in the header for the rows on the page, showing a mixed state when only some are ticked. While anything is ticked, a bar above the table shows "N selected", Export selected (the CSV of just those rows), Delete and a clear (×). Delete asks first ("Delete 3 opportunities?", then the same explanation a record's own Delete gives, with Cancel and Delete). A new search or filter clears the selection. Merge, Duplicate, Assign and Send to Pricing are left out: they need flows and roles not designed here | Selecting and deleting several rows at once was missing; raised as a quick win in the design review | Figma Make list, bulk bar and select-all | L27 (no bulk actions for now) | Proposed |
| P2a | On an opportunity's Policies card, the policy number opens a read-only panel at the right of the page: insured and carrier, policy number and status, the ten key fields of L17, the people with their roles, and the opportunities the policy is on. One full-width button, Open full policy record, goes to the policy page, where it is edited. The row pencil goes; unlink stays, and Add policy is still a dialog. The panel dims the page behind it, as the dialogs do, and leaves the assistant usable (C15); the dimming fades in and out and the panel eases in from the right with it; ×, Esc or a click on the dimmed page closes it. While an opportunity is still being created the pencil and dialog stay, since a policy added to a draft is still being filled in. Needs a small new side panel: the design system has none. The target option of two for P2 | Checking a policy from an opportunity means opening an edit form or leaving the page | Figma Make policy panel (PolicyPeek) | L14 (row pencil opens the dialog over the record) | Proposed |
| P2b | The policy dialog opened from an opportunity (Add policy and the row pencil) splits its one long column into four tabs: Details, People, Notes, Documents, with a count on each that has something in it. Same fields, same single Save and Cancel for all four, and what is typed in one tab is kept while another is open. "Link an existing one instead" stays above the tabs. Stepping into a person comes back to the People tab. If a file still needs its details, Save opens the Documents tab instead of being greyed out with no reason in sight. The smaller option of two for P2 | The dialog is long and Notes and Documents sit below the fold | The 80/20 alternative to the Figma Make side panel | L14 (one column of plain sections, no tabs) | Proposed |
| P3 | Every list row ends with a ⋮ menu, held at the right edge when the table pans (it and the name column held at the left each wear one continuous soft shadow down the table, only while other columns are hidden beneath them, and the text passing beneath fades out before it reaches them; the tables in a record's cards wear the same shadows, in place of C17's shadow on every cell): Edit, and below a divider, Delete in red. Edit opens the record with its Details card ready to type in. Delete asks first with the same words as the record's own Actions menu, and stays on the list. The menu acts on its own row only, whatever is ticked. Duplicate is left out: a record is named after its insureds, so a copy would look the same as the original, and what to copy is not decided. Needs an icon-only version of the platform's Actions menu, with a divider and a red item | There was no quick way to edit or delete one record from the list | Figma Make list, row menu (there, Edit only opens the record, and Delete acts at once with Undo) | L8 (delete is in the record's Actions menu) | Proposed |
| P4 | On the Opportunities list, Policies shows the policies instead of how many: the first policy's number as a link and, when there are others, "+1 more", which opens a short list of them all with carrier, subtype and face amount. Pointing at the number shows the same facts. A status is named in plain grey only when the policy is not in force. A policy without a number reads "No policy number"; an opportunity without policies shows a dash. The column moves to just after Insured. A number goes to the policy's page, or opens the side panel over the list if P2a is chosen. Search, filters and Export use the numbers; the count stays as a column that is off by default, Number of policies, for sorting and filtering | A count says nothing about which policy it is, and finding one meant opening the opportunity | Figma Make list, policies on the row | — | Proposed |
| P5a | On an opportunity's page, a full-width row of arrows under the header shows the path from Qualified to Funded: stages behind are grey with a check, the current one is green and the widest, the ones ahead are grey. Choosing another stage asks "Move O-1042 to Offer?" first, then moves it and records it in Activity. The Stage field stays in Details and the two always agree. Declined can come from any stage, so it is not on the path: the arrows go grey and the word Declined stands at the end; it is still set in Details. The arrows pan sideways, with no scrollbar over them, when they do not fit, and are not shown while an opportunity is being created. Make's warning triangles (files missing for a stage) and its required reason for declining or moving back are left out: which files each stage needs, and the reasons, are not decided here. The target option of two for P5 | Where a deal stands is a word among the Details fields; it should be clear at a glance | Figma Make opportunity page, stage path | L5 (no stage bar or header control) | Proposed |
| P5b | The same path as a thin line under the header, to read only: the stages behind and the current one are green, with the current one's name in bold. The stage is changed in Details, as now. Declined is shown as in P5a. The smaller option of two for P5: it adds no second way to change the stage | As P5a | The 80/20 alternative to the Figma Make stage path | L5 (no stage bar) | Proposed |
| P6 | An opportunity's heading follows Figma Make: a circle with the first insured's initials, the name at 30px, a line with the number, Survivorship when a policy has it, and the source, then a summary; at the right an Edit button (opens Details for typing) and a ⋯ menu holding Delete, in place of the Actions menu. The heading and the stage bar are each a full-width band with a rule under it. The summary has three parts: Combined Face (its policies' face amounts added up), Policies (how many, then the amount and carrier of each, three at most and then "+N more"), and Contact (the first insured's primary phone and email, with their name when there is more than one insured). It is to read only and follows the cards below when they change. A policy with no amount says "No face amount" and adds nothing to the total. When the page is narrow (the assistant open) the name is 20px and the summary is smaller and runs the full width; the parts wrap if they still do not fit, and are not shown while an opportunity is being created. Make's priority flag is left out (Rush stays a Yes/No field), as are Duplicate, renaming and the rest of its ⋯ menu, which have nothing behind them here, and amounts are written in full, as everywhere else | The total of the policies is not on the page, and the policies and contact need scrolling to | Figma Make opportunity page, header | L4 (header is name, number and Actions; no avatar or statistics), L8 (delete is in the Actions menu) | Proposed |

## Not designed yet

The workspace tab strip: deliberately left out of the prototype and not decided. Justin, 12-17: "we don't
want that yet", to be taken up when there is more product input. A rider's own extra
fields (an amount, a date) have no place in the rider checklist. The per-person facts the app's Parties
card edits (smoker, rating class) are shown but cannot be entered. Finding out later that a policy
duplicates an existing one (merge).
