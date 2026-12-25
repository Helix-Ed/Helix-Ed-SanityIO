// Creates the 'BioBrawl Leadership' role, sorted above BioBrawl Committee, and
// gives it to Ivan Zhang and Angela Ling, at Ivan's request, so the BioBrawl team
// section lists them first instead of under a trailing 'Team' heading. Not titled
// plain 'Leadership': HelixEd's About page already has that filter, built from the
// Officer box, and would show two. Existing roles are kept. Stops if someone still
// has only old role fields, because the websites ignore those once 'roles' is set.
// Safe to re-run. Dry run unless -- --apply.
//
//   npx sanity exec migrations/add-biobrawl-leadership.mjs --with-user-token [-- --apply]
import {getCliClient} from 'sanity/cli'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw', useCdn: false})
const ROLE = {
  _id: 'role-biobrawl-leadership',
  _type: 'biobrawlRole',
  title: 'BioBrawl Leadership',
  showOnBiobrawl: true,
  sortOrder: 25,
}
const ids = ['vDT1T1HiasR5tCmBV8OlvP', '25b8b092-8704-46c5-a5b0-7e7eee76bc69']
const tx = client.transaction()
if (await client.getDocument(ROLE._id)) console.log(`${ROLE.title}: exists, skipped`)
else {
  tx.create(ROLE)
  console.log(`${ROLE.title}: create, sort order ${ROLE.sortOrder}`)
}
const docs = await client.fetch(
  '*[_id in $ids]{_id, _rev, name, roles, "old": [role, biobrawlRoles, teamGroups][defined(@)]}',
  {ids: ids.flatMap((id) => [id, `drafts.${id}`])},
)
for (const d of docs) {
  const roles = d.roles ?? []
  if (roles.some((r) => r._ref === ROLE._id)) {
    console.log(`${d.name} (${d._id}): already has it, skipped`)
    continue
  }
  if (!roles.length && d.old?.flat().length) throw new Error(`${d.name} has old role fields: ${JSON.stringify(d.old)}`)
  const next = [...roles, {_type: 'reference', _key: 'biobrawl-leadership', _ref: ROLE._id}]
  tx.patch(d._id, (patch) => patch.ifRevisionId(d._rev).set({roles: next}))
  console.log(`${d.name} (${d._id}): ${roles.length} -> ${next.length} roles`)
}
const count = tx.toJSON().length
console.log(`\n${count} mutations`)
if (!apply) console.log('Dry run. Nothing written.')
else if (count) console.log(`Applied, transaction ${(await tx.commit()).transactionId}`)
