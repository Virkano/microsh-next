<template>
  <div class="workspace-content">
    <div class="workspace-hero-card">
      <div class="workspace-hero-copy">
        <span class="workspace-overline">ARCHITECTURE / READY</span>
        <h2>主应用管理入口，<br />子应用专注自身。</h2>
        <p>此页面只验证架构链路：独立运行、主应用挂载、路由同步、组件卸载和单独发布。</p>
        <RouterLink to="/detail/42" class="workspace-hero-link">测试深层链接 <span>↗</span></RouterLink>
      </div>
      <div class="workspace-orbit" aria-hidden="true"><span>M</span></div>
    </div>
    <div class="workspace-feature-grid">
      <article><span>01 / ENTRY</span><strong>独立入口</strong><p>开发时直连 Vite 服务；生产时从静态目录加载。</p></article>
      <article><span>02 / CONTEXT</span><strong>显式通信</strong><p>用户与导航通过 HostBridge 传入，不读取主应用内部状态。</p></article>
      <article><span>03 / RELEASE</span><strong>单独交付</strong><p>子应用构建和版本路径与主应用分开。</p></article>
    </div>
  </div>
</template>
