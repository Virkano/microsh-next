import { h, type Component, type FunctionalComponent } from 'vue'
import { FileViewer, type FileViewerOptions } from '@file-viewer/vue3'
import { pdfRenderer } from '@file-viewer/renderer-pdf'
import { wordRenderer } from '@file-viewer/renderer-word'
import { spreadsheetRenderer } from '@file-viewer/renderer-spreadsheet'
import { presentationRenderer } from '@file-viewer/renderer-presentation'
import { ofdRenderer } from '@file-viewer/renderer-ofd'

// 业务示例使用的五类格式按需装配，避免 Office preset 顺带引入韩文、iWork 和 WordPerfect 引擎。
// 上游 renderer 使用 HTMLDivElement 泛型，组件选项使用 HTMLElement 泛型；运行时协议一致。
const officeRenderers = [
  pdfRenderer,
  wordRenderer,
  spreadsheetRenderer,
  presentationRenderer,
  ofdRenderer
] as unknown as NonNullable<FileViewerOptions['renderers']>

export interface ArtFileViewerProps {
  /** 可直接访问的文件地址；鉴权文件建议先获取二进制并传入 file。 */
  url?: string
  /** 本地文件或已鉴权下载后封装的 File，优先于 url。 */
  file?: File
  /** URL 不带扩展名时提供真实文件名，例如 report.docx。 */
  name?: string
  /** 预览区域高度，数字按像素处理。 */
  height?: number | string
  /** 可覆盖默认主题、工具栏、渲染器等原生选项。 */
  options?: FileViewerOptions
}

/** JSZip 在主线程解析 DOCX 时使用 setImmediate；必须挂在真实 Window 上，供 qiankun 沙箱外的模块解析。 */
function ensureDocxScheduler() {
  if (typeof document === 'undefined') return
  const nativeWindow = document.defaultView as
    | (Window & {
        setImmediate?: (callback: (...args: unknown[]) => void, ...args: unknown[]) => number
        clearImmediate?: (handle: number) => void
      })
    | null
  if (!nativeWindow || nativeWindow.setImmediate) return
  nativeWindow.setImmediate = (callback, ...args) => nativeWindow.setTimeout(callback, 0, ...args)
  nativeWindow.clearImmediate = (handle) => nativeWindow.clearTimeout(handle)
}

/** 使用独立入口装配常用办公格式，并将上游组件类型限制在包内部。 */
export const ArtFileViewer: FunctionalComponent<ArtFileViewerProps> = (props, { attrs }) => {
  ensureDocxScheduler()
  const { class: className, style: customStyle, ...viewerAttrs } = attrs
  const height = typeof props.height === 'number' ? `${props.height}px` : props.height || '560px'
  const shellStyle = {
    width: '100%',
    height,
    minHeight: '220px',
    overflow: 'hidden',
    border: '1px solid var(--microsh-border, #e5e7eb)',
    borderRadius: 'var(--microsh-card-radius, 8px)',
    background: 'var(--microsh-surface, #fff)'
  }
  const options: FileViewerOptions = {
    renderers: officeRenderers,
    rendererMode: 'replace',
    theme: 'light',
    locale: 'zh-CN',
    styleIsolation: 'shadow',
    toolbar: { position: 'bottom-right' },
    ...props.options
  }
  const content =
    props.file || props.url?.trim()
      ? h(FileViewer as Component, {
          ...viewerAttrs,
          file: props.file,
          url: props.url,
          name: props.name,
          options
        })
      : h(
          'div',
          {
            style: {
              display: 'grid',
              height: '100%',
              placeItems: 'center',
              color: 'var(--microsh-muted, #8b95a7)',
              fontSize: '13px'
            }
          },
          '请选择文件或提供文件地址'
        )
  return h(
    'div',
    { class: ['art-file-viewer', className], style: [shellStyle, customStyle] },
    content
  )
}

ArtFileViewer.props = ['url', 'file', 'name', 'height', 'options']
ArtFileViewer.inheritAttrs = false
