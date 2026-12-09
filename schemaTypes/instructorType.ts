import {defineField, defineType} from 'sanity'

// One person on the HelixEd or BioBrawl team. The document type stays named
// 'instructor' so existing entries and website queries keep working; the Studio
// title says 'Team Member' because not everyone here teaches.
//
// A person can be an instructor/TA, hold BioBrawl roles, or both. Teaching fields
// (school, subjects, bio) are required only for Teachers and TAs; someone who is
// only on the BioBrawl team needs a name, image and at least one BioBrawl role.

type PersonDoc = {role?: string; biobrawlRoles?: unknown[]}

const teaches = (doc?: PersonDoc) => doc?.role === 'Teacher' || doc?.role === 'TA'

export const instructorType = defineType({
  name: 'instructor',
  title: 'Team Member',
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
          value || !teaches(context.document as PersonDoc) ? true : 'Required for Teachers and TAs',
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
            !teaches(context.document as PersonDoc) || (Array.isArray(value) && value.length > 0)
              ? true
              : 'At least one subject is required for Teachers and TAs',
          ),
    },
    {
      name: 'role',
      title: 'HelixEd Role',
      type: 'string',
      description: 'Leave empty for someone who is only on the BioBrawl team.',
      options: {
        list: [
          { title: 'TA', value: 'TA' },
          { title: 'Teacher', value: 'Teacher' },
          { title: 'Mascot', value: 'Mascot' },
        ],
      },
      validation: rule =>
        rule.custom((value, context) => {
          const roles = (context.document as PersonDoc | undefined)?.biobrawlRoles
          return value || (Array.isArray(roles) && roles.length > 0)
            ? true
            : 'Choose a HelixEd role, a BioBrawl role, or both'
        }),
    },
    defineField({
      name: 'biobrawlRoles',
      title: 'BioBrawl Roles',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'biobrawlRole'}]}],
      description:
        "Groups this person appears in on the BioBrawl team sections of both websites. Pick an existing role, or use 'Create new' to add one.",
      validation: (rule) => rule.unique(),
    }),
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
      description: 'Lower numbers appear first. If not set, this person will appear last.',
      initialValue: 999,
    },
    {
      name: 'bio',
      title: 'Bio',
      type: 'text',
      validation: rule =>
        rule.custom((value, context) =>
          value || !teaches(context.document as PersonDoc) ? true : 'Required for Teachers and TAs',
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
      title: 'Team Groups (old)',
      type: 'array',
      of: [{type: 'string'}],
      description: "Replaced by 'BioBrawl Roles' above, which the websites read. Move any value here into BioBrawl Roles, then clear this field.",
      options: {
        list: [{title: 'BioBrawl Committee', value: 'biobrawlCommittee'}],
      },
      // Shown only while a document still holds an old value, so it can be moved.
      hidden: ({document}) => !(Array.isArray(document?.teamGroups) && document.teamGroups.length > 0),
    }),
    defineField({
      name: 'pastMember',
      title: 'Past Member',
      type: 'boolean',
      initialValue: false,
      description: "Moves this person to the About page 'Past Members' tab and out of the current tabs, and off the BioBrawl team sections.",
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
  preview: {
    select: {
      title: 'name',
      role: 'role',
      bb0: 'biobrawlRoles.0.title',
      bb1: 'biobrawlRoles.1.title',
      media: 'image',
    },
    prepare: ({title, role, bb0, bb1, media}) => ({
      title,
      subtitle: [role, bb0, bb1].filter(Boolean).join(', '),
      media,
    }),
  },
});
