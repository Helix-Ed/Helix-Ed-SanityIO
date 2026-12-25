// Drops the conference abstracts from Ivan Zhang's bio, at his request. Touches
// only that phrase, in the published document and any open draft, and fails if
// the document changed since it was read. Dry run unless -- --apply.
//
//   npx sanity exec migrations/drop-bio-abstracts.mjs --with-user-token [-- --apply]
import {getCliClient} from 'sanity/cli'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw', useCdn: false})
const id = 'vDT1T1HiasR5tCmBV8OlvP'
const phrase = ', contributing to abstracts for OARSI and ORS'
const docs = await client.fetch('*[_id in $ids]{_id, _rev, name, bio}', {ids: [id, `drafts.${id}`]})
const tx = client.transaction()
for (const d of docs) {
  if (!d.bio?.includes(phrase)) {
    console.log(`${d.name} (${d._id}): phrase not found, skipped`)
    continue
  }
  const bio = d.bio.replace(phrase, '')
  tx.patch(d._id, (patch) => patch.ifRevisionId(d._rev).set({bio}))
  console.log(`${d.name} (${d._id})\n- ${d.bio}\n+ ${bio}`)
}
const count = tx.toJSON().length
console.log(`\n${count} mutations`)
if (!apply) console.log('Dry run. Nothing written.')
else if (count) console.log(`Applied, transaction ${(await tx.commit()).transactionId}`)
