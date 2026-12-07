import type { App as VueApp } from 'vue'
import type { HostMountProps } from '../contracts/index.js'

export function createVueMicroApp(createApp: (props: HostMountProps) => VueApp<Element>) {
  let instance: VueApp<Element> | null = null

  return {
    async bootstrap() {},
    async mount(props: HostMountProps) {
      if (instance) throw new Error('Micro app is already mounted')

      const target = props.container.querySelector('#app')
      if (!target) throw new Error('Micro app mount node #app was not found')

      const app = createApp(props)
      app.mount(target)
      instance = app
    },
    async unmount() {
      instance?.unmount()
      instance = null
    }
  }
}
