-- 子应用本地维护菜单展示与页面；若依菜单表只负责角色授权。
-- 旧版混合展示页已移除，执行此迁移时先清理原菜单和角色关联。
DELETE FROM sys_role_menu WHERE menu_id BETWEEN 6004 AND 6011;
DELETE FROM sys_menu WHERE menu_id BETWEEN 6004 AND 6011;

-- 两个目录设为隐藏，避免主应用侧栏重复出现子应用本地导航。
-- getRouters 仍会返回隐藏路由，主应用据此生成路由授权。
INSERT INTO sys_menu
  (menu_id, menu_name, parent_id, order_num, path, component, route_name, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, remark)
VALUES
  (6100, '组件中心', 6000, 3, 'components', NULL, 'WorkspaceComponents', 1, 0, 'M', '1', '0', '', 'component', 'microsh', NOW(), '子应用本地展示的组件目录'),
  (6101, '图标', 6100, 1, 'icons', 'microsh/workspace/components/icons', 'WorkspaceIcons', 1, 0, 'C', '1', '0', 'microsh:workspace:components:icons', 'color', 'microsh', NOW(), ''),
  (6102, '图像裁剪', 6100, 2, 'image-crop', 'microsh/workspace/components/image-crop', 'WorkspaceImageCrop', 1, 0, 'C', '1', '0', 'microsh:workspace:components:image-crop', 'image', 'microsh', NOW(), ''),
  (6103, 'Excel 导入导出', 6100, 3, 'excel', 'microsh/workspace/components/excel', 'WorkspaceExcel', 1, 0, 'C', '1', '0', 'microsh:workspace:components:excel', 'download', 'microsh', NOW(), ''),
  (6104, '视频播放器', 6100, 4, 'video', 'microsh/workspace/components/video', 'WorkspaceVideo', 1, 0, 'C', '1', '0', 'microsh:workspace:components:video', 'video', 'microsh', NOW(), ''),
  (6114, '文件预览', 6100, 5, 'file-viewer', 'microsh/workspace/components/file-viewer', 'WorkspaceFileViewer', 1, 0, 'C', '1', '0', 'microsh:workspace:components:file-viewer', 'document', 'microsh', NOW(), ''),
  (6105, '数字滚动', 6100, 6, 'count', 'microsh/workspace/components/count', 'WorkspaceCount', 1, 0, 'C', '1', '0', 'microsh:workspace:components:count', 'number', 'microsh', NOW(), ''),
  (6106, '富文本编辑器', 6100, 7, 'editor', 'microsh/workspace/components/editor', 'WorkspaceEditor', 1, 0, 'C', '1', '0', 'microsh:workspace:components:editor', 'edit', 'microsh', NOW(), ''),
  (6107, '水印', 6100, 8, 'watermark', 'microsh/workspace/components/watermark', 'WorkspaceWatermark', 1, 0, 'C', '1', '0', 'microsh:workspace:components:watermark', 'water', 'microsh', NOW(), ''),
  (6108, '右键菜单', 6100, 9, 'context-menu', 'microsh/workspace/components/context-menu', 'WorkspaceContextMenu', 1, 0, 'C', '1', '0', 'microsh:workspace:components:context-menu', 'menu', 'microsh', NOW(), ''),
  (6109, '二维码', 6100, 10, 'qrcode', 'microsh/workspace/components/qrcode', 'WorkspaceQrCode', 1, 0, 'C', '1', '0', 'microsh:workspace:components:qrcode', 'code', 'microsh', NOW(), ''),
  (6110, '拖拽', 6100, 11, 'drag', 'microsh/workspace/components/drag', 'WorkspaceDrag', 1, 0, 'C', '1', '0', 'microsh:workspace:components:drag', 'drag', 'microsh', NOW(), ''),
  (6111, '文字滚动', 6100, 12, 'text-scroll', 'microsh/workspace/components/text-scroll', 'WorkspaceTextScroll', 1, 0, 'C', '1', '0', 'microsh:workspace:components:text-scroll', 'font', 'microsh', NOW(), ''),
  (6112, '礼花', 6100, 13, 'celebration', 'microsh/workspace/components/celebration', 'WorkspaceCelebration', 1, 0, 'C', '1', '0', 'microsh:workspace:components:celebration', 'magic', 'microsh', NOW(), ''),
  (6113, '组件总览', 6100, 14, 'index', 'microsh/workspace/components/index', 'WorkspaceComponentIndex', 1, 0, 'C', '1', '0', 'microsh:workspace:components:index', 'component', 'microsh', NOW(), ''),
  (6200, '功能示例', 6000, 4, 'examples', NULL, 'WorkspaceExamples', 1, 0, 'M', '1', '0', '', 'component', 'microsh', NOW(), '子应用本地展示的功能示例目录'),
  (6201, '前端权限', 6200, 1, 'access', 'microsh/workspace/examples/access', 'WorkspaceAccessExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:access', 'lock', 'microsh', NOW(), ''),
  (6202, '标签页', 6200, 2, 'tabs', 'microsh/workspace/examples/tabs', 'WorkspaceTabsExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:tabs', 'tab', 'microsh', NOW(), ''),
  (6203, '基础表格', 6200, 3, 'basic-table', 'microsh/workspace/examples/basic-table', 'WorkspaceBasicTableExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:basic-table', 'table', 'microsh', NOW(), ''),
  (6204, '高级表格', 6200, 4, 'advanced-table', 'microsh/workspace/examples/advanced-table', 'WorkspaceAdvancedTableExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:advanced-table', 'table', 'microsh', NOW(), ''),
  (6205, '表单', 6200, 5, 'form', 'microsh/workspace/examples/form', 'WorkspaceFormExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:form', 'edit', 'microsh', NOW(), ''),
  (6206, '搜索表单', 6200, 6, 'search-form', 'microsh/workspace/examples/search-form', 'WorkspaceSearchFormExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:search-form', 'search', 'microsh', NOW(), ''),
  (6207, '左右布局表格', 6200, 7, 'split-table', 'microsh/workspace/examples/split-table', 'WorkspaceSplitTableExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:split-table', 'layout', 'microsh', NOW(), ''),
  (6208, 'Socket 连接', 6200, 8, 'socket', 'microsh/workspace/examples/socket', 'WorkspaceSocketExample', 1, 0, 'C', '1', '0', 'microsh:workspace:examples:socket', 'link', 'microsh', NOW(), '')
ON DUPLICATE KEY UPDATE menu_name = VALUES(menu_name), parent_id = VALUES(parent_id), order_num = VALUES(order_num), path = VALUES(path), component = VALUES(component), visible = VALUES(visible), perms = VALUES(perms);
