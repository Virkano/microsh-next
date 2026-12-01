export interface Session {
  userId: string
  displayName: string
  roles: string[]
}

export interface AppDefinition {
  name: string
  title: string
  routeBase: string
  entry: string
}

export interface AppManifest {
  apps: AppDefinition[]
}

export interface HostBridge {
  getSession(): Session | null
  navigate(path: string): Promise<void>
}

export interface HostMountProps {
  container: HTMLElement
  bridge: HostBridge
}

export const hostBridgeKey = Symbol('hostBridge')
