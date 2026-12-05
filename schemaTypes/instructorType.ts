import {defineField, defineType} from 'sanity'

export const instructorType = defineType({
  name: 'instructor',
  title: 'Instructor',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: rule => rule.required(),
    },
    {
      name: 'school',
      title: 'School',
      type: 'string',
      validation: rule =>
        rule.custom((value, context) =>
          value || (context.document as {role?: string} | undefined)?.role === 'Mascot'
            ? true
            : 'Required',
        ),
    },
    {
      name: 'schoolShort',
      title: 'School (short)',
      type: 'string',
      description: "Short school name for team cards, e.g. 'UC Berkeley'.",
    },
    {
        name: 'subjects',
        title: 'Subjects',
        type: 'array',
        of: [{ type: 'string' }],
        validation: rule =>
          rule.custom((value, context) =>
            (context.document as {role?: string} | undefined)?.role === 'Mascot' ||
            (Array.isArray(value) && value.length > 0)
              ? true
              : 'At least one subject is required',
          ),
    },
    {
      name: 'role',
      title: 'Role',
      type: 'string',
      options: {
        list: [
          { title: 'TA', value: 'TA' },
          { title: 'Teacher', value: 'Teacher' },
          { title: 'Mascot', value: 'Mascot' },
        ],
      },
      validation: rule => rule.required(),
    },
    {
      name: 'officer',
      title: 'Officer',
      type: 'boolean',
      initialValue: false, 
    },
    {
      name: 'additionalRole',
      title: 'Additional Role',
      type: 'string',
    },
    {
      name: 'sortOrder',
      title: 'Sort Order',
      type: 'number',
      description: 'Lower numbers appear first. If not set, instructor will appear last.',
      initialValue: 999,
    },
    {
      name: 'bio',
      title: 'Bio',
      type: 'text',
      validation: rule =>
        rule.custom((value, context) =>
          value || (context.document as {role?: string} | undefined)?.role === 'Mascot'
            ? true
            : 'Required',
        ),
    },
    defineField({
      name: 'achievements',
      title: 'Achievements',
      type: 'array',
      of: [{type: 'string'}],
      description: "2-3 short badges shown on the instructor card on the course page, e.g. 'USABO Semifinalist', 'AP Biology 5'.",
      validation: (rule) => rule.max(3),
    }),
    defineField({
      name: 'teamGroups',
      title: 'Team Groups',
      type: 'array',
      of: [{type: 'string'}],
      description: "Extra About-page groups this person appears in, in addition to their normal tab.",
      options: {
        list: [{title: 'BioBrawl Committee', value: 'biobrawlCommittee'}],
      },
    }),
    defineField({
      name: 'pastMember',
      title: 'Past Member',
      type: 'boolean',
      initialValue: false,
      description: "Moves this person to the About page 'Past Members' tab and out of the current tabs.",
    }),
    {
      name: 'image',
      title: 'Image',
      type: 'image',
      validation: rule => rule.required(),
      
      options: {
        hotspot: true, // Enables image cropping in the Sanity Studio
      },
      fields: [
        {
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          options: {
            isHighlighted: true, // Marks as important
          },
        },
      ],
    },
  ],
});