-- 已部署环境的增量迁移：文件预览由子应用本地菜单展示，若依仅控制路由授权。
UPDATE sys_menu SET order_num = menu_id - 6105 + 6 WHERE menu_id BETWEEN 6105 AND 6113 AND parent_id = 6100;
INSERT INTO sys_menu
  (menu_id, menu_name, parent_id, order_num, path, component, route_name, is_frame, is_cache, menu_type, visible, status, perms, icon, create_by, create_time, remark)
VALUES
  (6114, '文件预览', 6100, 5, 'file-viewer', 'microsh/workspace/components/file-viewer', 'WorkspaceFileViewer', 1, 0, 'C', '1', '0', 'microsh:workspace:components:file-viewer', 'document', 'microsh', NOW(), '子应用文件预览组件演示')
ON DUPLICATE KEY UPDATE menu_name = VALUES(menu_name), parent_id = VALUES(parent_id), order_num = VALUES(order_num), path = VALUES(path), component = VALUES(component), visible = VALUES(visible), perms = VALUES(perms);
