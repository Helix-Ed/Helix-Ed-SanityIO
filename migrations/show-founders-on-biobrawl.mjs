// Ticks BioBrawl in 'Organization' for Ivan Zhang and Angela Ling, at Ivan's
// request, so the BioBrawl team section lists them. Keeps HelixEd ticked and
// leaves roles alone. Skips anyone already listed, so re-running is safe, and
// fails if a document changed since it was read. Dry run unless -- --apply.
//
//   npx sanity exec migrations/show-founders-on-biobrawl.mjs --with-user-token [-- --apply]
import {getCliClient} from 'sanity/cli'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw', useCdn: false})
const ids = ['vDT1T1HiasR5tCmBV8OlvP', '25b8b092-8704-46c5-a5b0-7e7eee76bc69']
const docs = await client.fetch('*[_id in $ids]{_id, _rev, name, orgs}', {
  ids: ids.flatMap((id) => [id, `drafts.${id}`]),
})
const tx = client.transaction()
for (const d of docs) {
  const before = d.orgs ?? []
  if (before.includes('biobrawl')) {
    console.log(`${d.name} (${d._id}): already listed, skipped`)
    continue
  }
  const orgs = [...before, 'biobrawl']
  tx.patch(d._id, (patch) => patch.ifRevisionId(d._rev).set({orgs}))
  console.log(`${d.name} (${d._id}): ${before.join(', ') || 'none'} -> ${orgs.join(', ')}`)
}
const count = tx.toJSON().length
console.log(`\n${count} mutations`)
if (!apply) console.log('Dry run. Nothing written.')
else if (count) console.log(`Applied, transaction ${(await tx.commit()).transactionId}`)
