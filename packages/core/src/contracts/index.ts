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

export type ExceptionStatus = 403 | 404 | 500

export interface HostBridge {
  routeBase: string
  /** 浏览器地址只由主应用维护，子应用使用内存路由并订阅主路由变化。 */
  getCurrentPath(): string
  onPathChange(listener: (path: string) => void): () => void
  getSession(): Session | null
  getAccess(): AccessSnapshot
  canVisit(path: string): boolean
  hasPermission(permission: string): boolean
  navigate(path: string): Promise<void>
  showException(status: ExceptionStatus): Promise<void>
}

export interface HostMountProps {
  container: HTMLElement
  bridge: HostBridge
}

export const hostBridgeKey = Symbol('hostBridge')
