import {defineField, defineType} from 'sanity'

// A role a team member can hold: 'Teacher', 'TA', 'Mascot', 'BioBrawl Committee',
// 'Question Writer', 'Web Developer', and so on. Roles are documents, not a fixed
// list, so editors add new ones from Studio (the team member's 'Roles' field has
// 'Create new') without a code change. A person may hold any number of roles,
// including none. Which website a person appears on is their 'Organization'.
//
// The type keeps its old name 'biobrawlRole' so existing role documents and every
// reference to them keep working; only the Studio title changed when HelixEd and
// BioBrawl roles were merged into one list.
//
// The websites treat the titles 'Teacher', 'TA' and 'Good Kitty' (the mascot, formerly 'Mascot') specially (course
// instructor cards, school/subjects/bio requirements), so keep those spellings.
export const biobrawlRoleType = defineType({
  name: 'biobrawlRole',
  title: 'Role',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description:
        "Shown as the filter label and group heading on the websites, e.g. 'Question Writers'. Keep 'Teacher', 'TA' and 'Good Kitty' (the mascot) spelled exactly like that.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'showOnBiobrawl',
      title: 'BioBrawl group',
      type: 'boolean',
      initialValue: false,
      description:
        "Tick for BioBrawl roles (e.g. BioBrawl Committee, Question Writer). On the BioBrawl site, people are grouped under these roles' titles; who appears there is set by each person's Organization.",
    }),
    defineField({
      name: 'sortOrder',
      title: 'Sort Order',
      type: 'number',
      description: 'Lower numbers appear first. If not set, this role appears last.',
      initialValue: 999,
    }),
  ],
  orderings: [
    {
      title: 'Sort Order',
      name: 'sortOrderAsc',
      by: [
        {field: 'sortOrder', direction: 'asc'},
        {field: 'title', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {title: 'title', sortOrder: 'sortOrder', bb: 'showOnBiobrawl'},
    prepare: ({title, sortOrder, bb}) => ({
      title,
      subtitle: [`Sort order ${sortOrder ?? 999}`, bb ? 'BioBrawl group' : null].filter(Boolean).join(', '),
    }),
  },
})
