// Copies every team member's old roles into the single 'roles' list.
//
//   npx sanity exec migrations/unify-roles.mjs --with-user-token            (dry run)
//   npx sanity exec migrations/unify-roles.mjs --with-user-token -- --apply (writes)
//
// Before the schema change a person had 'role' (Teacher / TA / Mascot string),
// 'biobrawlRoles' (references) and possibly the older 'teamGroups' value
// 'biobrawlCommittee'. This script:
//   1. creates Role documents for 'Teacher', 'TA', 'Mascot' (and 'BioBrawl
//      Committee' if a legacy teamGroups value needs it) when missing;
//   2. ticks 'Show on BioBrawl site' on every Role document that existed before,
//      because before this change every Role document was a BioBrawl role;
//   3. fills 'roles' on each person (published and draft) whose 'roles' is empty,
//      from the union of the old fields.
// It never clears the old fields, so live websites still reading them keep
// working; clearing them is a separate step once both sites read 'roles'.
// Re-running is safe: people who already have 'roles' are skipped.
import {getCliClient} from 'sanity/cli'
import {randomUUID} from 'node:crypto'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'})
const key = () => randomUUID().replace(/-/g, '').slice(0, 12)

const NEW_ROLES = [
  {title: 'Teacher', sortOrder: 10, showOnBiobrawl: false},
  {title: 'TA', sortOrder: 20, showOnBiobrawl: false},
  {title: 'Mascot', sortOrder: 90, showOnBiobrawl: false},
]
const COMMITTEE = {title: 'BioBrawl Committee', sortOrder: 30, showOnBiobrawl: true}

const roles = await client.fetch('*[_type == "biobrawlRole" && !(_id in path("drafts.**"))]{_id, title, showOnBiobrawl}')
const people = await client.fetch(
  '*[_type == "instructor"]{_id, name, role, roles, teamGroups, "bb": biobrawlRoles[]._ref}',
)

const byTitle = new Map(roles.map((r) => [r.title.trim().toLowerCase(), r]))
const tx = client.transaction()
const log = []

// Existing roles were all BioBrawl roles.
for (const r of roles) {
  if (r.showOnBiobrawl == null) {
    tx.patch(r._id, (p) => p.set({showOnBiobrawl: true}))
    log.push(`role "${r.title}": tick Show on BioBrawl site`)
  }
}

const needsCommittee = people.some((p) => !p.bb?.length && p.teamGroups?.includes('biobrawlCommittee'))
for (const spec of needsCommittee ? [...NEW_ROLES, COMMITTEE] : NEW_ROLES) {
  if (byTitle.has(spec.title.toLowerCase())) continue
  const doc = {_id: randomUUID(), _type: 'biobrawlRole', ...spec}
  tx.create(doc)
  byTitle.set(spec.title.toLowerCase(), doc)
  log.push(`role "${spec.title}": create`)
}

for (const p of people) {
  if (p.roles?.length) continue
  const ids = []
  if (p.role) ids.push(byTitle.get(p.role.trim().toLowerCase())._id)
  for (const ref of p.bb ?? []) ids.push(ref)
  if (!p.bb?.length && p.teamGroups?.includes('biobrawlCommittee')) ids.push(byTitle.get('biobrawl committee')._id)
  const unique = [...new Set(ids)]
  if (!unique.length) {
    log.push(`${p.name} (${p._id}): no old role, left with none`)
    continue
  }
  const titles = unique.map((id) => [...byTitle.values()].find((r) => r._id === id)?.title ?? id)
  tx.patch(p._id, (patch) =>
    patch.set({roles: unique.map((id) => ({_type: 'reference', _ref: id, _key: key()}))}),
  )
  log.push(`${p.name} (${p._id}): roles = ${titles.join(', ')}`)
}

console.log(log.join('\n'))
console.log(`\n${tx.toJSON().length} mutations`)
if (apply) {
  const res = await tx.commit()
  console.log(`Applied, transaction ${res.transactionId}`)
} else {
  console.log('Dry run. Nothing written. Re-run with -- --apply to write.')
}
