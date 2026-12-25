// Replaces Ivan Zhang's bio with the version he approved on 2026-12-25: no
// conference abstracts, and it says he founded HelixEd and BioBrawl. Writes only
// over the bio it was written against, in the published document and any open
// draft, and fails if the document changed since it was read. Dry run unless
// -- --apply.
//
//   npx sanity exec migrations/update-ivan-bio.mjs --with-user-token [-- --apply]
import {getCliClient} from 'sanity/cli'

const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({perspective: 'raw', useCdn: false})
const id = 'vDT1T1HiasR5tCmBV8OlvP'
const oldPhrase = ', contributing to abstracts for OARSI and ORS'
const bio =
  'Ivan is the founder of HelixEd and BioBrawl. He is a junior at UC Berkeley studying Molecular and Cell Biology and Business Administration through the Robinson Life Sciences, Business, and Entrepreneurship Program. He researches heart failure at the Gladstone Institutes and has worked on knee osteoarthritis research at Stanford. He started BioBrawl so students could learn the science, then learn to make the case for it.'
const docs = await client.fetch('*[_id in $ids]{_id, _rev, name, bio}', {ids: [id, `drafts.${id}`]})
const tx = client.transaction()
for (const d of docs) {
  if (!d.bio?.includes(oldPhrase)) {
    console.log(`${d.name} (${d._id}): not the old bio, skipped`)
    continue
  }
  tx.patch(d._id, (patch) => patch.ifRevisionId(d._rev).set({bio}))
  console.log(`${d.name} (${d._id})\n- ${d.bio}\n+ ${bio}`)
}
const count = tx.toJSON().length
console.log(`\n${count} mutations`)
if (!apply) console.log('Dry run. Nothing written.')
else if (count) console.log(`Applied, transaction ${(await tx.commit()).transactionId}`)
