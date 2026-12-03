export interface Session {
  userId: string
  displayName: string
  roles: string[]
  permissions: string[]
}

export interface MenuNode {
  path: string
  title: string
  icon?: string
  children?: MenuNode[]
}

export interface RouteGrant {
  key: string
  path: string
  title: string
  appName: string
  menu: boolean
  icon?: string
}

export interface AccessSnapshot {
  menus: MenuNode[]
  routes: RouteGrant[]
  permissions: string[]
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
  routeBase: string
  getSession(): Session | null
  getAccess(): AccessSnapshot
  canVisit(path: string): boolean
  hasPermission(permission: string): boolean
  navigate(path: string): Promise<void>
}

export interface HostMountProps {
  container: HTMLElement
  bridge: HostBridge
}

export const hostBridgeKey = Symbol('hostBridge')
