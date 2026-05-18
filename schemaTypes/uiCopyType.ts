import {defineField, defineType} from 'sanity'

export const uiCopyType = defineType({
  name: 'uiCopy',
  title: 'UI Copy',
  type: 'document',
  fields: [
    defineField({
      name: 'featuredSubjects',
      title: 'Featured subjects',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'List of featured subjects shown in the UI',
    }),
  ],
});
