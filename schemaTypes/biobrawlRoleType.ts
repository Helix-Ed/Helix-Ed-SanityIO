import {defineField, defineType} from 'sanity'

// A role someone can hold on the BioBrawl team, e.g. 'BioBrawl Committee',
// 'Question Writer', 'Moderator / Judge', 'Volunteer / Staff'. Roles are documents,
// not a fixed list, so editors can add new ones from Studio without a code change:
// the 'BioBrawl Roles' field on a team member offers every role here, plus
// 'Create new'. Both websites group people under these roles' titles.
export const biobrawlRoleType = defineType({
  name: 'biobrawlRole',
  title: 'BioBrawl Role',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: "Shown as the group heading on the websites, e.g. 'Question Writers'.",
      validation: (rule) => rule.required(),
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
    select: {title: 'title', sortOrder: 'sortOrder'},
    prepare: ({title, sortOrder}) => ({title, subtitle: `Sort order ${sortOrder ?? 999}`}),
  },
})
