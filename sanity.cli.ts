import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'snhw886v',
    dataset: 'production'
  },
  studioHost: 'helix-ed',
  deployment: {
    appId: 'ljc6ke4z5e58tnq0xlhxq2m5',
  },
  /**
   * Enable auto-updates for studios.
   * Learn more at https://www.sanity.io/docs/cli#auto-updates
   */
  autoUpdates: true,
})
