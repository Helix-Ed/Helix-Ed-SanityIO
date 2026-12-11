// Fills each team member's 'Organization' (orgs) to match where they appeared
// before the field existed: everyone on HelixEd's About page, plus BioBrawl for
// anyone holding a role marked 'BioBrawl group'. Skips people who already have
// orgs, so re-running is safe. Dry run unless -- --apply.
//
//   npx sanity exec migrations/backfill-orgs.mjs --with-user-token [-- --apply]
import {getCliClient} from 'sanity/cli'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'})
const people = await client.fetch(
  '*[_type == "instructor" && !defined(orgs)]{_id, name, "bb": count(roles[@->showOnBiobrawl == true]) > 0}',
)
const tx = client.transaction()
for (const p of people) {
  const orgs = p.bb ? ['helixed', 'biobrawl'] : ['helixed']
  tx.patch(p._id, (patch) => patch.set({orgs}))
  console.log(`${p.name} (${p._id}): ${orgs.join(', ')}`)
}
console.log(`\n${tx.toJSON().length} mutations`)
if (apply) console.log(`Applied, transaction ${(await tx.commit()).transactionId}`)
else console.log('Dry run. Nothing written.')
