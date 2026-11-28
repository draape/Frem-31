import {defineConfig, type WorkspaceOptions} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure, singletonTypes} from './structure'
import {templates} from './schemaTypes/templates'

// Everything both workspaces share: the content model, desk structure,
// templates and singleton lock. Only the dataset differs.
const shared = {
  projectId: 'auquaqxb',

  plugins: [structureTool({structure}), visionTool()],

  schema: {
    types: schemaTypes,
    // Appended to the auto-generated per-type templates rather than replacing
    // them, so the default "Create new" entries keep working.
    templates: (prev) => [...prev, ...templates],
  },

  document: {
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({action}) =>
            ['publish', 'discardChanges', 'restore'].includes(action ?? ''),
          )
        : input,
    newDocumentOptions: (prev, {creationContext}) =>
      creationContext.type === 'global'
        ? prev.filter((template) => !singletonTypes.has(template.templateId))
        : prev,
  },
} satisfies Omit<WorkspaceOptions, 'name' | 'basePath' | 'dataset'>

// Production comes first, so editors land on the live site's content. Test is
// a sandbox and holds the fixtures CI's e2e suite reads.
export default defineConfig([
  {...shared, name: 'production', title: 'frem-31', basePath: '/production', dataset: 'production'},
  {...shared, name: 'test', title: 'frem-31 (test)', basePath: '/test', dataset: 'test'},
])
