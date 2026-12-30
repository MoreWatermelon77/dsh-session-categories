window.__ModuleLoader__.load({
  id: '@local/dsh-session-categories',
  factory(require) {
    /* Client half: sidebar-integrated categorized browser plus management drawer. */
    const React = require('react')
    const h = React.createElement
    const Fragment = React.Fragment
    const { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } = React

    const NS = 'dsh-session-categories'
    const API_ROOT = 'dsh-session-categories/api'
    const MAX_NAME_LENGTH = 60
    const MAX_CATEGORIES_PER_SCOPE = 200
    const CATEGORY_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/
    const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/g

    const zh = {
      title: '会话归类',
      subtitle: '手动整理工作区与其中的会话',
      open: '会话归类',
      footerAria: '打开会话归类',
      panelAria: '会话归类管理',
      close: '关闭',
      tabWorkspaces: '工作区归类',
      tabSessions: '会话归类',
      hintWorkspaces: '把工作区放进自定义归类，点击归类标题可折叠。未归类工作区保留在原始工作区列表中；删除归类只会释放其中的工作区。',
      hintSessions: '每个工作区可以单独设置会话归类。删除归类时可选择仅释放会话，或归档会话后移除归类。',
      newWorkspaceCategory: '新建工作区归类',
      newSessionCategory: '新建会话归类',
      namePlaceholder: '输入归类名称',
      create: '创建',
      cancel: '取消',
      save: '保存',
      rename: '重命名',
      delete: '删除',
      renameCategory: '重命名归类：{name}',
      deleteCategory: '删除归类：{name}',
      expandCategory: '展开归类：{name}',
      collapseCategory: '折叠归类：{name}',
      oneWorkspace: '1 个工作区',
      manyWorkspaces: '{count} 个工作区',
      oneSession: '1 个会话',
      manySessions: '{count} 个会话',
      uncategorizedSessions: '未归类会话',
      noWorkspaceCategories: '还没有工作区归类',
      noWorkspaceCategoriesHint: '点击「新建工作区归类」，然后在侧边栏「工作区」模块中右键工作区，选择「归入工作区归类」。',
      noSessionCategories: '这个工作区还没有会话归类',
      noSessionCategoriesHint: '点击「新建会话归类」，再为下面的会话选择归类。',
      emptyWorkspaceCategory: '这个归类里还没有工作区。在「工作区」模块中右键工作区，选择「归入工作区归类」即可加入。',
      emptySessionCategory: '这个归类里还没有会话。在「未归类会话」中为会话选择此归类即可加入。',
      allSessionsCategorized: '这个工作区中的所有会话都已归类。',
      noWorkspaces: '还没有工作区',
      noWorkspacesHint: '先在 DSH 侧边栏添加工作区，再回来归类。',
      noSessionsInWorkspace: '这个工作区还没有可归类的会话。',
      workspaceLabel: '工作区',
      workspacePickerAria: '选择要整理的工作区',
      uncategorizedOption: '未归类（移出归类）',
      moveWorkspacePlaceholder: '归入归类…',
      moveSessionPlaceholder: '归入归类…',
      moveWorkspaceAria: '移动工作区「{name}」',
      moveSessionAria: '移动会话「{name}」',
      noCategoriesForAssign: '先新建一个归类',
      untitled: '未命名',
      nameRequired: '归类名称不能为空',
      nameDuplicate: '已有同名归类，请换一个名称',
      nameTooLong: '归类名称最多 60 个字符',
      tooManyCategories: '归类数量已达上限（200 个）',
      tooManyTotalCategories: '归类总数已达上限（400 个）',
      loading: '正在加载归类…',
      dataLoading: '正在加载工作区与会话…',
      loadError: '无法读取归类数据',
      loadErrorHint: '请确认插件已启用并已刷新页面，然后重试。',
      retry: '重试',
      saving: '正在保存…',
      saved: '已自动保存',
      autoSaveHint: '更改会自动保存',
      conflictFooter: '已重新载入，刚才的修改未保存',
      saveErrorShort: '保存失败',
      saveErrorTitle: '更改尚未保存',
      saveError: '保存失败：{message}',
      conflictTitle: '归类已在其他窗口更新',
      conflict: '已载入最新数据，刚才的修改没有保存。请重新操作。',
      dismiss: '知道了',
      unknownError: '未知错误',
      archiveTag: '已归档',
      runningTag: '运行中',
      deleteWorkspaceTitle: '删除工作区归类「{name}」？',
      deleteWorkspaceBody: '归类中的 {count} 个工作区会回到原始工作区列表。工作区本身、目录和会话都不会被删除。',
      deleteWorkspaceAction: '删除归类并释放工作区',
      deleteSessionTitle: '删除「{workspace}」的会话归类「{name}」？',
      deleteSessionBody: '归类中有 {count} 个会话。请选择删除方式：',
      deleteModeAria: '选择删除方式',
      deleteReleaseOption: '仅删除归类',
      deleteReleaseHint: '会话释放回所属工作区，出现在「未归类会话」中，会话内容不受影响。',
      deleteArchiveOption: '删除全部会话（归档，可恢复）',
      deleteArchiveHint: '在 DSH 中即归档：会话从工作区列表中移除，但保留归档记录与本地文件，之后可在已归档会话中恢复。',
      deleteArchiveRunning: '其中 {count} 个会话正在运行，继续会先停止运行，再归档会话。',
      deleteArchiveEmpty: '归类中没有可删除的会话。',
      deleteSessionReleaseAction: '仅删除归类并释放会话',
      deleteSessionArchiveAction: '归档全部会话并移除归类',
      archiveProgress: '正在归档会话 {done}/{total}…',
      deleteFailed: '操作未完成：{message}',
      working: '正在处理…',
      menuItem: '打开会话归类…',
      browserTitle: '工作区',
      browserCategoriesTitle: '归类',
      browserModuleAria: '切换原始与归类模块',
      browserModuleWorkspaces: '原始',
      browserModuleCategories: '归类',
      browserDefaultWorkspace: '默认工作区',
      browserSearch: '搜索工作区和会话',
      browserSearchPlaceholder: '搜索工作区或会话…',
      browserClearSearch: '清除搜索',
      browserManage: '管理归类',
      browserAddWorkspace: '添加工作区',
      browserAdding: '正在选择目录…',
      browserAddFailed: '添加工作区失败：{message}',
      browserNoResults: '没有匹配的工作区或会话',
      browserNoWorkspaces: '还没有工作区',
      browserNoWorkspacesHint: '点击上方按钮添加工作区',
      browserLoading: '正在加载工作区…',
      browserLoadingSessions: '正在加载会话…',
      browserNoSessions: '暂无会话',
      browserNoCategorizedSessions: '暂无已归类会话',
      browserNoCategorizedContent: '还没有归类内容',
      browserNoCategorizedContentHint: '在「工作区」模块中，通过工作区或会话的右键菜单把它们归入归类。',
      browserNewSession: '新会话',
      browserNewSessionIn: '在「{name}」中新建会话',
      browserUngroupedSessions: '未分组会话',
      browserArchivedSessions: '已归档会话',
      browserArchivedHint: '取消归档后可打开',
      browserUncategorizedSessions: '未归类会话',
      browserWorkspaceMenuAria: '工作区「{name}」的操作',
      browserSessionMenuAria: '会话「{name}」的操作',
      browserManageWorkspace: '管理工作区归类…',
      browserManageSession: '管理会话归类…',
      browserMenuAssignWorkspace: '归入工作区归类',
      browserMenuAssignSession: '归入会话归类',
      browserMenuUncategorized: '未归类（移出归类）',
      browserExpand: '展开',
      browserCollapse: '折叠',
      browserPinned: '置顶',
      browserJustNow: '刚刚',
      browserMinutesAgo: '{count} 分钟前',
      browserHoursAgo: '{count} 小时前',
      browserDaysAgo: '{count} 天前',
      browserLoadCategoriesFailed: '归类数据加载失败',
      browserRetryLoad: '重试',
      browserTreeAria: '工作区和会话',
    }

    const en = {
      title: 'Session categories',
      subtitle: 'Organize workspaces and their sessions by hand',
      open: 'Categories',
      footerAria: 'Open session categories',
      panelAria: 'Session categories manager',
      close: 'Close',
      tabWorkspaces: 'Workspace categories',
      tabSessions: 'Session categories',
      hintWorkspaces: 'Put workspaces into custom categories. Click a category title to collapse it. Uncategorized workspaces stay in the original Workspaces list; deleting a category only releases its workspaces.',
      hintSessions: 'Each workspace keeps its own session categories. When deleting one, choose to release its sessions or archive them first.',
      newWorkspaceCategory: 'New workspace category',
      newSessionCategory: 'New session category',
      namePlaceholder: 'Category name',
      create: 'Create',
      cancel: 'Cancel',
      save: 'Save',
      rename: 'Rename',
      delete: 'Delete',
      renameCategory: 'Rename category: {name}',
      deleteCategory: 'Delete category: {name}',
      expandCategory: 'Expand category: {name}',
      collapseCategory: 'Collapse category: {name}',
      oneWorkspace: '1 workspace',
      manyWorkspaces: '{count} workspaces',
      oneSession: '1 session',
      manySessions: '{count} sessions',
      uncategorizedSessions: 'Uncategorized sessions',
      noWorkspaceCategories: 'No workspace categories yet',
      noWorkspaceCategoriesHint: 'Choose New workspace category, then right-click a workspace in the sidebar Workspaces module and choose Move to workspace category.',
      noSessionCategories: 'No session categories in this workspace yet',
      noSessionCategoriesHint: 'Choose New session category, then pick a category for the sessions below.',
      emptyWorkspaceCategory: 'No workspaces in this category yet. In the Workspaces module, right-click a workspace and choose Move to workspace category to add it here.',
      emptySessionCategory: 'No sessions in this category yet. Use a session’s category picker under Uncategorized sessions to add it here.',
      allSessionsCategorized: 'All sessions in this workspace are categorized.',
      noWorkspaces: 'No workspaces yet',
      noWorkspacesHint: 'Add a workspace from the DSH sidebar first, then come back to categorize it.',
      noSessionsInWorkspace: 'This workspace has no sessions to categorize yet.',
      workspaceLabel: 'Workspace',
      workspacePickerAria: 'Choose the workspace to organize',
      uncategorizedOption: 'Uncategorized (remove from category)',
      moveWorkspacePlaceholder: 'Move to category…',
      moveSessionPlaceholder: 'Move to category…',
      moveWorkspaceAria: 'Move workspace “{name}”',
      moveSessionAria: 'Move session “{name}”',
      noCategoriesForAssign: 'Create a category first',
      untitled: 'Untitled',
      nameRequired: 'Category name cannot be blank',
      nameDuplicate: 'A category with that name already exists. Choose another name.',
      nameTooLong: 'Category names can be up to 60 characters',
      tooManyCategories: 'Category limit reached (200)',
      tooManyTotalCategories: 'Total category limit reached (400)',
      loading: 'Loading categories…',
      dataLoading: 'Loading workspaces and sessions…',
      loadError: 'Couldn’t load categories',
      loadErrorHint: 'Make sure the plugin is enabled and the page is refreshed, then try again.',
      retry: 'Retry',
      saving: 'Saving…',
      saved: 'Saved automatically',
      autoSaveHint: 'Changes save automatically',
      conflictFooter: 'Reloaded; your last edit was not saved',
      saveErrorShort: 'Save failed',
      saveErrorTitle: 'Changes aren’t saved yet',
      saveError: 'Couldn’t save: {message}',
      conflictTitle: 'Categories changed in another window',
      conflict: 'The latest data has been loaded and your last edit was not saved. Please try it again.',
      dismiss: 'Dismiss',
      unknownError: 'Unknown error',
      archiveTag: 'Archived',
      runningTag: 'Running',
      deleteWorkspaceTitle: 'Delete workspace category “{name}”?',
      deleteWorkspaceBody: 'The {count} workspaces in this category return to the original Workspaces list. The workspaces themselves, their directories, and their sessions are not deleted.',
      deleteWorkspaceAction: 'Delete category and release workspaces',
      deleteSessionTitle: 'Delete session category “{name}” in “{workspace}”?',
      deleteSessionBody: 'Sessions in this category: {count}. Choose how to delete the category:',
      deleteModeAria: 'Choose how to delete',
      deleteReleaseOption: 'Delete the category only',
      deleteReleaseHint: 'Sessions are released back to their workspace under Uncategorized sessions. Their content is unchanged.',
      deleteArchiveOption: 'Delete all sessions (archive, recoverable)',
      deleteArchiveHint: 'DSH archives them: they leave the workspace list, but archived records and local files are kept and can be restored from archived sessions later.',
      deleteArchiveRunning: '{count} of these sessions are running. Continuing stops them first, then archives the sessions.',
      deleteArchiveEmpty: 'There are no sessions here to delete.',
      deleteSessionReleaseAction: 'Delete category and release sessions',
      deleteSessionArchiveAction: 'Archive all sessions and remove category',
      archiveProgress: 'Archiving sessions {done}/{total}…',
      deleteFailed: 'Couldn’t finish: {message}',
      working: 'Working…',
      menuItem: 'Open session categories…',
      browserTitle: 'Workspaces',
      browserCategoriesTitle: 'Categories',
      browserModuleAria: 'Switch between Original and Categories',
      browserModuleWorkspaces: 'Original',
      browserModuleCategories: 'Categories',
      browserDefaultWorkspace: 'Default workspace',
      browserSearch: 'Search workspaces and sessions',
      browserSearchPlaceholder: 'Search workspaces or sessions…',
      browserClearSearch: 'Clear search',
      browserManage: 'Manage categories',
      browserAddWorkspace: 'Add workspace',
      browserAdding: 'Choosing a directory…',
      browserAddFailed: 'Couldn’t add workspace: {message}',
      browserNoResults: 'No matching workspaces or sessions',
      browserNoWorkspaces: 'No workspaces yet',
      browserNoWorkspacesHint: 'Use the button above to add a workspace',
      browserLoading: 'Loading workspaces…',
      browserLoadingSessions: 'Loading sessions…',
      browserNoSessions: 'No sessions yet',
      browserNoCategorizedSessions: 'No categorized sessions',
      browserNoCategorizedContent: 'No categorized content yet',
      browserNoCategorizedContentHint: 'In the Workspaces module, use a workspace or session context menu to assign it to a category.',
      browserNewSession: 'New session',
      browserNewSessionIn: 'New session in “{name}”',
      browserUngroupedSessions: 'Ungrouped sessions',
      browserArchivedSessions: 'Archived sessions',
      browserArchivedHint: 'Unarchive to open',
      browserUncategorizedSessions: 'Uncategorized sessions',
      browserWorkspaceMenuAria: 'Actions for workspace “{name}”',
      browserSessionMenuAria: 'Actions for session “{name}”',
      browserManageWorkspace: 'Manage workspace categories…',
      browserManageSession: 'Manage session categories…',
      browserMenuAssignWorkspace: 'Move to workspace category',
      browserMenuAssignSession: 'Move to session category',
      browserMenuUncategorized: 'Uncategorized (remove from category)',
      browserExpand: 'Expand',
      browserCollapse: 'Collapse',
      browserPinned: 'Pinned',
      browserJustNow: 'just now',
      browserMinutesAgo: '{count}m ago',
      browserHoursAgo: '{count}h ago',
      browserDaysAgo: '{count}d ago',
      browserLoadCategoriesFailed: 'Couldn’t load category data',
      browserRetryLoad: 'Retry',
      browserTreeAria: 'Workspaces and sessions',
    }

    /* Small original outline icons, drawn locally so the plugin imports no UI packages. */
    function iconProps(size) {
      return {
        width: size || 16,
        height: size || 16,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }
    }

    function IconLayers(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('path', { d: 'M8 2.2l5.6 3.1L8 8.4 2.4 5.3 8 2.2Z' }),
        h('path', { d: 'M2.8 8.1L8 11l5.2-2.9' }),
        h('path', { d: 'M2.8 10.8L8 13.7l5.2-2.9' }),
      )
    }

    function IconFolder(props) {
      const p = iconProps(props && props.size)
      return h('svg', p, h('path', {
        d: 'M2 4.6A1.6 1.6 0 0 1 3.6 3h2.7c.45 0 .88.19 1.2.52L8.4 4.4h4A1.6 1.6 0 0 1 14 6v5.4A1.6 1.6 0 0 1 12.4 13H3.6A1.6 1.6 0 0 1 2 11.4V4.6Z',
      }))
    }

    function IconTag(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('path', { d: 'M2.5 2.5h4.2c.42 0 .83.17 1.13.47l5.2 5.2a1.6 1.6 0 0 1 0 2.26l-2.6 2.6a1.6 1.6 0 0 1-2.26 0l-5.2-5.2A1.6 1.6 0 0 1 2.5 6.7V2.5Z' }),
        h('path', { d: 'M5.5 5.5h.01' }),
      )
    }

    function IconChevron(props) {
      const p = iconProps(props && props.size)
      return h('svg', p, h('path', { d: 'M4 6l4 4 4-4' }))
    }

    function IconPlus(props) {
      const p = iconProps(props && props.size)
      return h('svg', p, h('path', { d: 'M8 3v10M3 8h10' }))
    }

    function IconPencil(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('path', { d: 'M3 13l.7-2.9L10.9 2.9a1.2 1.2 0 0 1 1.7 0l.5.5a1.2 1.2 0 0 1 0 1.7L5.9 12.3 3 13Z' }),
        h('path', { d: 'M9.8 4l2.2 2.2' }),
      )
    }

    function IconTrash(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('path', { d: 'M3 4.5h10M6.2 4.5V3.2h3.6v1.3M4.5 4.5l.6 8.1h5.8l.6-8.1M6.7 7v3.2M9.3 7v3.2' }),
      )
    }

    function IconClose(props) {
      const p = iconProps(props && props.size)
      return h('svg', p, h('path', { d: 'M4 4l8 8M12 4l-8 8' }))
    }

    function IconCheck(props) {
      const p = iconProps(props && props.size)
      return h('svg', p, h('path', { d: 'M3.2 8.4l2.9 2.9 6.7-6.9' }))
    }

    function IconAlert(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('path', { d: 'M8 2.3l5.6 10H2.4l5.6-10Z' }),
        h('path', { d: 'M8 6.2v3.2M8 11.2h.01' }),
      )
    }

    function IconSearch(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('circle', { cx: 6.8, cy: 6.8, r: 4.2 }),
        h('path', { d: 'M10 10l4 4' }),
      )
    }

    function IconFolderPlus(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('path', { d: 'M1.8 4.4A1.4 1.4 0 0 1 3.2 3h3l1.5 1.6h4.9A1.4 1.4 0 0 1 14 6v2.2M2 4.8v6.7A1.4 1.4 0 0 0 3.4 13h5.2' }),
        h('path', { d: 'M12 9.5v4.5M9.75 11.75h4.5' }),
      )
    }

    function IconChatPlus(props) {
      const p = iconProps(props && props.size)
      return h('svg', p,
        h('path', { d: 'M2.5 3.2h11v7.6H8l-3 2.5v-2.5H2.5V3.2Z' }),
        h('path', { d: 'M8 5.2v3.6M6.2 7h3.6' }),
      )
    }

    function emptyData() {
      return { version: 1, workspaceCategories: [], sessionCategories: {} }
    }

    function isRecord(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value)
    }

    function copyData(data) {
      return JSON.parse(JSON.stringify(data))
    }

    function normalizeData(raw) {
      const source = isRecord(raw) ? raw : {}
      const data = emptyData()
      const readMembers = (value) => {
        const result = []
        const seen = new Set()
        if (!Array.isArray(value)) return result
        for (const id of value) {
          if (typeof id !== 'string') continue
          const trimmed = id.trim()
          if (trimmed === '' || seen.has(trimmed)) continue
          seen.add(trimmed)
          result.push(trimmed)
        }
        return result
      }
      const readCategory = (item, membersKey) => {
        if (!isRecord(item)) return null
        const id = typeof item.id === 'string' ? item.id.trim() : ''
        const name = typeof item.name === 'string' ? item.name.replace(CONTROL_CHARACTERS, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH) : ''
        if (!CATEGORY_ID_PATTERN.test(id) || name === '') return null
        return {
          id,
          name,
          [membersKey]: readMembers(item[membersKey]),
          collapsed: item.collapsed === true,
          createdAt: typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? Math.trunc(item.createdAt) : 0,
        }
      }

      const seenWorkspaceCategoryIds = new Set()
      for (const rawCategory of Array.isArray(source.workspaceCategories) ? source.workspaceCategories : []) {
        if (data.workspaceCategories.length >= MAX_CATEGORIES_PER_SCOPE) break
        const category = readCategory(rawCategory, 'workspaceIds')
        if (category === null || seenWorkspaceCategoryIds.has(category.id)) continue
        seenWorkspaceCategoryIds.add(category.id)
        data.workspaceCategories.push(category)
      }

      const rawSessionCategories = isRecord(source.sessionCategories) ? source.sessionCategories : {}
      for (const [workspaceId, rawCategories] of Object.entries(rawSessionCategories)) {
        if (!Array.isArray(rawCategories)) continue
        const seenIds = new Set()
        const categories = []
        for (const rawCategory of rawCategories) {
          if (categories.length >= MAX_CATEGORIES_PER_SCOPE) break
          const category = readCategory(rawCategory, 'sessionIds')
          if (category === null || seenIds.has(category.id)) continue
          seenIds.add(category.id)
          categories.push(category)
        }
        if (categories.length > 0) data.sessionCategories[workspaceId] = categories
      }
      return data
    }

    function makeId(prefix) {
      const cryptoObject = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined
      if (cryptoObject && typeof cryptoObject.randomUUID === 'function') {
        return `${prefix}-${cryptoObject.randomUUID()}`
      }
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    }

    function validateName(raw, categories, exceptId) {
      const name = typeof raw === 'string'
        ? raw.replace(CONTROL_CHARACTERS, ' ').replace(/\s+/g, ' ').trim()
        : ''
      if (name === '') return { ok: false, error: 'nameRequired' }
      if (name.length > MAX_NAME_LENGTH) return { ok: false, error: 'nameTooLong' }
      const lowered = name.toLocaleLowerCase()
      if (categories.some(category => category.id !== exceptId && category.name.toLocaleLowerCase() === lowered)) {
        return { ok: false, error: 'nameDuplicate' }
      }
      return { ok: true, name }
    }

    function apiUrl(path) {
      const base = typeof document !== 'undefined' && typeof document.baseURI === 'string' && document.baseURI !== ''
        ? document.baseURI
        : 'http://dsh.internal/'
      try {
        return new URL(`${API_ROOT}/${path}`, base).href
      } catch {
        return `/${API_ROOT}/${path}`
      }
    }

    async function apiJson(path, options) {
      const response = await fetch(apiUrl(path), {
        credentials: 'same-origin',
        cache: 'no-store',
        ...(options || {}),
      })
      let payload = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }
      if (!response.ok || payload === null || payload.ok !== true) {
        const error = new Error(payload && payload.error && payload.error.message ? payload.error.message : `HTTP ${response.status}`)
        error.code = payload && payload.error && payload.error.code ? payload.error.code : 'http-error'
        error.status = response.status
        if (payload && payload.current) error.current = payload.current
        throw error
      }
      return payload
    }

    function createStore() {
      let snapshot = {
        phase: 'loading',
        data: emptyData(),
        revision: 0,
        saving: false,
        savedOnce: false,
        saveError: null,
        loadError: null,
        open: false,
        tab: 'workspaces',
        lastTab: 'workspaces',
        module: readBrowserModule(),
        activeWorkspaceId: null,
        focusSessionId: null,
        returnFocus: null,
      }
      const listeners = new Set()
      let dirty = false
      let flushing = false
      let controller = null

      const emit = () => {
        for (const listener of [...listeners]) listener()
      }
      const update = (patch) => {
        snapshot = { ...snapshot, ...patch }
        emit()
      }

      async function load(signal) {
        update({ phase: 'loading', loadError: null })
        try {
          const payload = await apiJson('state', { signal })
          if (signal && signal.aborted) return
          snapshot = {
            ...snapshot,
            phase: 'ready',
            data: normalizeData(payload.state),
            revision: Number.isInteger(payload.revision) && payload.revision >= 0 ? payload.revision : 0,
            saving: false,
            saveError: null,
          }
          emit()
        } catch (error) {
          if ((signal && signal.aborted) || (error && error.name === 'AbortError')) return
          snapshot = {
            ...snapshot,
            phase: 'error',
            loadError: error && error.message ? error.message : 'load failed',
          }
          emit()
        }
      }

      async function flush() {
        if (flushing) return
        flushing = true
        try {
          while (dirty) {
            dirty = false
            const sentData = snapshot.data
            const sentRevision = snapshot.revision
            if (!snapshot.saving || snapshot.saveError) {
              snapshot = { ...snapshot, saving: true, saveError: null }
              emit()
            }
            let payload
            try {
              payload = await apiJson('state', {
                method: 'PUT',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ state: sentData, revision: sentRevision }),
              })
            } catch (error) {
              if (error && error.code === 'conflict' && error.current && isRecord(error.current.state)) {
                snapshot = {
                  ...snapshot,
                  data: normalizeData(error.current.state),
                  revision: Number.isInteger(error.current.revision) && error.current.revision >= 0
                    ? error.current.revision
                    : snapshot.revision,
                  saving: false,
                  saveError: { code: 'conflict' },
                }
                dirty = false
                emit()
                return
              }
              snapshot = {
                ...snapshot,
                saving: false,
                saveError: { code: 'save', message: error && error.message ? error.message : 'unknown' },
              }
              dirty = false
              emit()
              return
            }
            const revision = Number.isInteger(payload.revision) && payload.revision >= 0
              ? payload.revision
              : sentRevision + 1
            if (snapshot.data === sentData) {
              snapshot = {
                ...snapshot,
                data: normalizeData(payload.state),
                revision,
                saving: false,
                savedOnce: true,
                saveError: null,
              }
              emit()
            } else {
              snapshot = { ...snapshot, revision }
            }
          }
        } finally {
          flushing = false
          if (dirty) void flush()
        }
      }

      return {
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        getSnapshot() {
          return snapshot
        },
        mount() {
          controller = new AbortController()
          void load(controller.signal)
          return () => {
            if (controller) controller.abort()
            controller = null
          }
        },
        retryLoad() {
          const signal = controller && !controller.signal.aborted ? controller.signal : undefined
          void load(signal)
        },
        edit(mutator) {
          if (snapshot.phase !== 'ready') return
          let draft
          try {
            draft = copyData(snapshot.data)
            const result = mutator(draft)
            if (result === false) return
          } catch (error) {
            console.warn('[dsh-session-categories] edit rejected:', error)
            return
          }
          snapshot = {
            ...snapshot,
            data: normalizeData(draft),
            saveError: null,
            saving: true,
          }
          dirty = true
          emit()
          void flush()
        },
        retrySave() {
          if (!snapshot.saveError || snapshot.saveError.code === 'conflict' || snapshot.phase !== 'ready') return
          snapshot = { ...snapshot, saving: true, saveError: null }
          dirty = true
          emit()
          void flush()
        },
        dismissSaveError() {
          if (!snapshot.saveError) return
          update({ saveError: null })
        },
        openPanel(options) {
          const opts = options || {}
          const active = typeof document !== 'undefined' ? document.activeElement : null
          const tab = opts.tab === 'sessions' || opts.tab === 'workspaces' ? opts.tab : snapshot.lastTab
          snapshot = {
            ...snapshot,
            open: true,
            tab,
            lastTab: tab,
            activeWorkspaceId: typeof opts.workspaceId === 'string' ? opts.workspaceId : snapshot.activeWorkspaceId,
            focusSessionId: typeof opts.sessionId === 'string' ? opts.sessionId : null,
            returnFocus: !snapshot.open && active && typeof active.focus === 'function' ? active : snapshot.returnFocus,
          }
          emit()
        },
        closePanel() {
          if (!snapshot.open) return
          const target = snapshot.returnFocus
          snapshot = { ...snapshot, open: false, returnFocus: null, focusSessionId: null }
          emit()
          if (target && target.isConnected) {
            setTimeout(() => {
              try { target.focus() } catch {}
            }, 0)
          }
        },
        togglePanel(options) {
          if (snapshot.open) this.closePanel()
          else this.openPanel(options)
        },
        setTab(tab) {
          if (tab !== 'sessions' && tab !== 'workspaces') return
          update({ tab, lastTab: tab })
        },
        setModule(value) {
          const next = value === 'categories' ? 'categories' : 'workspaces'
          if (snapshot.module === next) return
          writeBrowserModule(next)
          update({ module: next })
        },
        setActiveWorkspace(workspaceId) {
          update({ activeWorkspaceId: workspaceId, focusSessionId: null })
        },
        clearFocusedSession() {
          if (snapshot.focusSessionId === null) return
          update({ focusSessionId: null })
        },
      }
    }

    const store = createStore()

    function useStore() {
      return useSyncExternalStore(store.subscribe, store.getSnapshot)
    }

    function translator(props) {
      if (props !== null && typeof props === 'object' && typeof props.t === 'function') return props.t
      return key => zh[key] || en[key] || key
    }

    function isReadyPhase(value) {
      return value === 'ready'
    }

    function countWorkspacesLabel(t, count) {
      return count === 1 ? t('oneWorkspace') : t('manyWorkspaces', { count })
    }

    function countSessionsLabel(t, count) {
      return count === 1 ? t('oneSession') : t('manySessions', { count })
    }

    const selectWorkspaceItems = snapshot => snapshot.items
    const selectArchivedSessionIds = snapshot => snapshot.archivedSessionIds
    const selectPinnedSessionIds = snapshot => snapshot.pinnedSessionIds
    const selectWorkspacePhase = snapshot => snapshot.phase
    const selectSessionList = snapshot => snapshot

    let timeFormatter = null
    if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
      try {
        timeFormatter = new Intl.DateTimeFormat(undefined, {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        })
      } catch {
        timeFormatter = null
      }
    }

    function formatTime(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return ''
      try {
        return timeFormatter ? timeFormatter.format(new Date(value)) : new Date(value).toLocaleString()
      } catch {
        return ''
      }
    }

    function getWorkspaceSessions(workspace, sessionList) {
      if (!workspace || !sessionList || !isRecord(sessionList.byId)) return []
      const result = []
      for (const id of workspace.sessionIds) {
        const session = sessionList.byId[id]
        if (!session) continue
        if (session.blank === true) continue
        if (session.origin === 'subagent' || session.origin === 'side') continue
        result.push(session)
      }
      return result
    }

    function totalCategoryCount(data) {
      let total = data.workspaceCategories.length
      for (const categories of Object.values(data.sessionCategories)) total += categories.length
      return total
    }

    function getFocusable(root) {
      if (!root) return []
      return Array.from(root.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )).filter(element => element.getClientRects().length > 0)
    }

    function handleInlineKeyDown(event, onCancel) {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onCancel()
      }
    }

    function EmptyState({ icon, title, hint, detail, action, tone }) {
      return h('div', { className: `dsh-sc-empty${tone === 'error' ? ' is-error' : ''}`, role: tone === 'error' ? 'alert' : undefined },
        h('span', { className: 'dsh-sc-empty-icon', 'aria-hidden': true }, icon || h(IconLayers, { size: 22 })),
        h('p', { className: 'dsh-sc-empty-title' }, title),
        hint ? h('p', { className: 'dsh-sc-empty-hint' }, hint) : null,
        detail ? h('p', { className: 'dsh-sc-empty-detail' }, detail) : null,
        action ? h('div', { className: 'dsh-sc-empty-action' }, action) : null,
      )
    }

    function WorkspaceRow({ t, workspace, categoryId, categories, onMove }) {
      const workspaceTitle = workspaceDisplayName(workspace, t)
      const label = t('moveWorkspaceAria', { name: workspaceTitle })
      const hasCategories = categories.length > 0
      const isMember = categoryId !== null && categoryId !== undefined
      return h('div', { className: 'dsh-sc-row', 'data-workspace-id': workspace.workspaceId },
        h('span', { className: 'dsh-sc-row-icon', 'aria-hidden': true }, h(IconFolder, { size: 15 })),
        h('div', { className: 'dsh-sc-row-copy' },
          h('span', { className: 'dsh-sc-row-title', title: workspaceTitle }, workspaceTitle),
          h('span', { className: 'dsh-sc-row-sub' },
            h('span', { className: 'dsh-sc-ellipsis', title: workspace.path }, workspace.path),
          ),
        ),
        h('select', {
          className: 'dsh-sc-select',
          value: isMember ? categoryId : '',
          'aria-label': label,
          title: label,
          disabled: !hasCategories && !isMember,
          onChange: (event) => {
            const value = event.target.value
            onMove(value === '' ? null : value)
          },
        },
          isMember
            ? h('option', { value: '' }, t('uncategorizedOption'))
            : h('option', { value: '' }, hasCategories ? t('moveWorkspacePlaceholder') : t('noCategoriesForAssign')),
          categories.map(category => h('option', { key: category.id, value: category.id }, category.name)),
        ),
      )
    }

    function SessionRow({ t, session, categoryId, categories, archived, highlighted, onMove }) {
      const title = session.title || t('untitled')
      const label = t('moveSessionAria', { name: title })
      const hasCategories = categories.length > 0
      const isMember = categoryId !== null && categoryId !== undefined
      const time = formatTime(session.updatedAt)
      return h('div', { className: `dsh-sc-row${highlighted ? ' is-focused' : ''}`, 'data-session-id': session.id, tabIndex: -1 },
        h('span', { className: 'dsh-sc-row-icon', 'aria-hidden': true }, h(IconTag, { size: 14 })),
        h('div', { className: 'dsh-sc-row-copy' },
          h('span', { className: 'dsh-sc-row-title', title }, title),
          h('span', { className: 'dsh-sc-row-sub' },
            time ? h('span', null, time) : null,
            archived ? h('span', { className: 'dsh-sc-tag' }, t('archiveTag')) : null,
            session.running ? h('span', { className: 'dsh-sc-tag is-running' }, t('runningTag')) : null,
          ),
        ),
        h('select', {
          className: 'dsh-sc-select',
          value: isMember ? categoryId : '',
          'aria-label': label,
          title: label,
          disabled: !hasCategories && !isMember,
          onChange: (event) => {
            const value = event.target.value
            onMove(value === '' ? null : value)
          },
        },
          isMember
            ? h('option', { value: '' }, t('uncategorizedOption'))
            : h('option', { value: '' }, hasCategories ? t('moveSessionPlaceholder') : t('noCategoriesForAssign')),
          categories.map(category => h('option', { key: category.id, value: category.id }, category.name)),
        ),
      )
    }

    function CategoryCard({
      t, category, categories, countText, emptyText, onToggle, onRename, onRequestDelete, idPrefix, children,
    }) {
      const [editing, setEditing] = useState(false)
      const [draft, setDraft] = useState(category.name)
      const [error, setError] = useState(null)
      const inputRef = useRef(null)
      const renameButtonRef = useRef(null)
      const bodyId = `${idPrefix}-body`
      const errorId = `${idPrefix}-error`

      useEffect(() => {
        if (!editing || !inputRef.current) return
        inputRef.current.focus()
        if (typeof inputRef.current.select === 'function') inputRef.current.select()
      }, [editing])

      const restoreRenameFocus = () => {
        requestAnimationFrame(() => {
          if (renameButtonRef.current) renameButtonRef.current.focus()
        })
      }
      const startEditing = () => {
        setDraft(category.name)
        setError(null)
        setEditing(true)
      }
      const cancelEditing = () => {
        setEditing(false)
        setError(null)
        restoreRenameFocus()
      }
      const submitRename = (event) => {
        event.preventDefault()
        const result = validateName(draft, categories, category.id)
        if (!result.ok) {
          setError(result.error)
          return
        }
        onRename(result.name)
        setEditing(false)
        setError(null)
        restoreRenameFocus()
      }
      const childCount = Array.isArray(children) ? children.length : 0

      return h('section', { className: `dsh-sc-cat${category.collapsed ? ' is-collapsed' : ''}`, 'data-category-id': category.id },
        h('div', { className: 'dsh-sc-cat-head' },
          editing
            ? h('form', { className: 'dsh-sc-inline-edit', onSubmit: submitRename },
              h('input', {
                ref: inputRef,
                className: 'dsh-sc-input',
                value: draft,
                maxLength: MAX_NAME_LENGTH,
                'aria-label': t('renameCategory', { name: category.name }),
                'aria-invalid': error ? 'true' : undefined,
                'aria-describedby': error ? errorId : undefined,
                onChange: (event) => {
                  setDraft(event.target.value)
                  if (error) setError(null)
                },
                onKeyDown: (event) => handleInlineKeyDown(event, cancelEditing),
              }),
              h('button', { type: 'submit', className: 'dsh-sc-icon-btn is-primary', 'aria-label': t('save'), title: t('save') }, h(IconCheck, { size: 15 })),
              h('button', { type: 'button', className: 'dsh-sc-icon-btn', 'aria-label': t('cancel'), title: t('cancel'), onClick: cancelEditing }, h(IconClose, { size: 15 })),
            )
            : h('button', {
              type: 'button',
              className: 'dsh-sc-cat-toggle',
              'aria-expanded': !category.collapsed,
              'aria-controls': bodyId,
              'aria-label': category.collapsed ? t('expandCategory', { name: category.name }) : t('collapseCategory', { name: category.name }),
              title: category.collapsed ? t('expandCategory', { name: category.name }) : t('collapseCategory', { name: category.name }),
              onClick: onToggle,
            },
              h('span', { className: `dsh-sc-chevron${category.collapsed ? ' is-collapsed' : ''}`, 'aria-hidden': true }, h(IconChevron, { size: 14 })),
              h('span', { className: 'dsh-sc-cat-name' }, category.name),
              h('span', { className: 'dsh-sc-count' }, countText),
            ),
          !editing
            ? h('div', { className: 'dsh-sc-cat-actions' },
              h('button', {
                ref: renameButtonRef,
                type: 'button',
                className: 'dsh-sc-icon-btn',
                'aria-label': t('renameCategory', { name: category.name }),
                title: t('rename'),
                onClick: startEditing,
              }, h(IconPencil, { size: 14 })),
              h('button', {
                type: 'button',
                className: 'dsh-sc-icon-btn is-danger',
                'aria-label': t('deleteCategory', { name: category.name }),
                title: t('delete'),
                onClick: onRequestDelete,
              }, h(IconTrash, { size: 14 })),
            )
            : null,
        ),
        editing && error
          ? h('p', { id: errorId, className: 'dsh-sc-form-error dsh-sc-cat-error', role: 'alert' }, t(error))
          : null,
        category.collapsed
          ? null
          : h('div', { id: bodyId, className: 'dsh-sc-cat-body' },
            childCount > 0
              ? h('div', { className: 'dsh-sc-list' }, children)
              : h('p', { className: 'dsh-sc-empty-line' }, emptyText),
          ),
      )
    }

    function WorkspaceCategoriesTab({ t, data, workspaces, store, onRequestDelete }) {
      const categories = data.workspaceCategories
      const [creating, setCreating] = useState(false)
      const [draft, setDraft] = useState('')
      const [createError, setCreateError] = useState(null)
      const createInputRef = useRef(null)
      const createButtonRef = useRef(null)

      useEffect(() => {
        if (creating && createInputRef.current) createInputRef.current.focus()
      }, [creating])

      const wsById = useMemo(() => new Map(workspaces.map(workspace => [workspace.workspaceId, workspace])), [workspaces])
      if (workspaces.length === 0) {
        return h(EmptyState, {
          icon: h(IconFolder, { size: 22 }),
          title: t('noWorkspaces'),
          hint: t('noWorkspacesHint'),
        })
      }

      const cancelCreate = () => {
        setCreating(false)
        setDraft('')
        setCreateError(null)
        requestAnimationFrame(() => {
          if (createButtonRef.current) createButtonRef.current.focus()
        })
      }
      const openCreate = () => {
        setDraft('')
        setCreateError(null)
        setCreating(true)
      }
      const submitCreate = (event) => {
        event.preventDefault()
        if (categories.length >= MAX_CATEGORIES_PER_SCOPE) {
          setCreateError('tooManyCategories')
          return
        }
        if (totalCategoryCount(data) >= 400) {
          setCreateError('tooManyTotalCategories')
          return
        }
        const result = validateName(draft, categories, null)
        if (!result.ok) {
          setCreateError(result.error)
          return
        }
        store.edit((next) => {
          if (next.workspaceCategories.length >= MAX_CATEGORIES_PER_SCOPE || totalCategoryCount(next) >= 400) return false
          next.workspaceCategories.push({
            id: makeId('wc'),
            name: result.name,
            workspaceIds: [],
            collapsed: false,
            createdAt: Date.now(),
          })
        })
        cancelCreate()
      }
      const moveWorkspace = (workspaceId, targetCategoryId) => {
        store.edit((next) => {
          for (const category of next.workspaceCategories) {
            category.workspaceIds = category.workspaceIds.filter(id => id !== workspaceId)
          }
          if (targetCategoryId !== null) {
            const target = next.workspaceCategories.find(category => category.id === targetCategoryId)
            if (target && !target.workspaceIds.includes(workspaceId)) target.workspaceIds.push(workspaceId)
          }
        })
      }

      return h(Fragment, null,
        h('p', { className: 'dsh-sc-hint' }, t('hintWorkspaces')),
        creating
          ? h('form', { className: 'dsh-sc-create-form', onSubmit: submitCreate },
            h('input', {
              ref: createInputRef,
              className: 'dsh-sc-input',
              value: draft,
              maxLength: MAX_NAME_LENGTH,
              placeholder: t('namePlaceholder'),
              'aria-label': t('newWorkspaceCategory'),
              'aria-invalid': createError ? 'true' : undefined,
              'aria-describedby': createError ? 'dsh-sc-wc-create-error' : undefined,
              onChange: (event) => {
                setDraft(event.target.value)
                if (createError) setCreateError(null)
              },
              onKeyDown: (event) => handleInlineKeyDown(event, cancelCreate),
            }),
            h('button', { type: 'submit', className: 'dsh-sc-btn is-primary' }, h(IconCheck, { size: 14 }), h('span', null, t('create'))),
            h('button', { type: 'button', className: 'dsh-sc-btn', onClick: cancelCreate }, h('span', null, t('cancel'))),
          )
          : h('button', { ref: createButtonRef, type: 'button', className: 'dsh-sc-btn is-primary dsh-sc-create-trigger', onClick: openCreate },
            h(IconPlus, { size: 14 }),
            h('span', null, t('newWorkspaceCategory')),
          ),
        createError && creating
          ? h('p', { id: 'dsh-sc-wc-create-error', className: 'dsh-sc-form-error', role: 'alert' }, t(createError))
          : null,
        categories.length === 0
          ? h('div', { className: 'dsh-sc-inline-empty' },
            h('p', { className: 'dsh-sc-inline-empty-title' }, t('noWorkspaceCategories')),
            h('p', { className: 'dsh-sc-inline-empty-hint' }, t('noWorkspaceCategoriesHint')),
          )
          : null,
        categories.map((category) => {
          const members = category.workspaceIds.map(workspaceId => wsById.get(workspaceId)).filter(Boolean)
          return h(CategoryCard, {
            key: category.id,
            t,
            category,
            categories,
            countText: countWorkspacesLabel(t, members.length),
            emptyText: t('emptyWorkspaceCategory'),
            idPrefix: `dsh-sc-wc-${category.id}`,
            onToggle: () => {
              store.edit((next) => {
                const target = next.workspaceCategories.find(item => item.id === category.id)
                if (target) target.collapsed = !target.collapsed
              })
            },
            onRename: (name) => {
              store.edit((next) => {
                const target = next.workspaceCategories.find(item => item.id === category.id)
                if (target) target.name = name
              })
            },
            onRequestDelete: () => onRequestDelete(category.id),
          }, members.map(workspace => h(WorkspaceRow, {
            key: workspace.workspaceId,
            t,
            workspace,
            categoryId: category.id,
            categories,
            onMove: targetCategoryId => moveWorkspace(workspace.workspaceId, targetCategoryId),
          })))
        }),
      )
    }

    function SessionWorkspaceView({
      t, data, workspace, sessionList, archivedSet, store, onRequestDelete, focusSessionId,
    }) {
      const workspaceId = workspace.workspaceId
      const categories = data.sessionCategories[workspaceId] || []
      const sessions = useMemo(() => getWorkspaceSessions(workspace, sessionList), [workspace, sessionList])
      const sessionById = useMemo(() => new Map(sessions.map(session => [session.id, session])), [sessions])
      const memberCategoryBySessionId = useMemo(() => {
        const map = new Map()
        for (const category of categories) {
          for (const sessionId of category.sessionIds) {
            if (sessionById.has(sessionId) && !map.has(sessionId)) map.set(sessionId, category.id)
          }
        }
        return map
      }, [categories, sessionById])
      const unassignedSessions = useMemo(
        () => sessions.filter(session => !memberCategoryBySessionId.has(session.id)),
        [sessions, memberCategoryBySessionId],
      )

      const [creating, setCreating] = useState(false)
      const [draft, setDraft] = useState('')
      const [createError, setCreateError] = useState(null)
      const [highlightSessionId, setHighlightSessionId] = useState(null)
      const createInputRef = useRef(null)
      const createButtonRef = useRef(null)
      const highlightTimerRef = useRef(null)

      useEffect(() => {
        if (creating && createInputRef.current) createInputRef.current.focus()
      }, [creating])

      useEffect(() => () => {
        if (highlightTimerRef.current !== null) clearTimeout(highlightTimerRef.current)
      }, [])

      useEffect(() => {
        if (!focusSessionId) return undefined
        if (!sessionById.has(focusSessionId)) {
          store.clearFocusedSession()
          return undefined
        }
        const owner = categories.find(category => category.sessionIds.includes(focusSessionId))
        if (owner && owner.collapsed) {
          store.edit((next) => {
            const list = next.sessionCategories[workspaceId]
            if (!Array.isArray(list)) return false
            const target = list.find(item => item.id === owner.id)
            if (target) target.collapsed = false
          })
          return undefined
        }
        const timer = setTimeout(() => {
          const rows = Array.from(document.querySelectorAll('.dsh-sc-row[data-session-id]'))
          const row = rows.find(element => element.getAttribute('data-session-id') === focusSessionId)
          if (row) {
            if (typeof row.scrollIntoView === 'function') row.scrollIntoView({ block: 'center', behavior: 'smooth' })
            const select = row.querySelector('select')
            if (select && !select.disabled && typeof select.focus === 'function') select.focus({ preventScroll: true })
            else if (typeof row.focus === 'function') row.focus({ preventScroll: true })
            setHighlightSessionId(focusSessionId)
            if (highlightTimerRef.current !== null) clearTimeout(highlightTimerRef.current)
            highlightTimerRef.current = setTimeout(() => {
              setHighlightSessionId(null)
              highlightTimerRef.current = null
            }, 1800)
          }
          store.clearFocusedSession()
        }, 80)
        return () => clearTimeout(timer)
      }, [focusSessionId, categories, sessionById, workspaceId, store])

      const cancelCreate = () => {
        setCreating(false)
        setDraft('')
        setCreateError(null)
        requestAnimationFrame(() => {
          if (createButtonRef.current) createButtonRef.current.focus()
        })
      }
      const openCreate = () => {
        setDraft('')
        setCreateError(null)
        setCreating(true)
      }
      const submitCreate = (event) => {
        event.preventDefault()
        if (categories.length >= MAX_CATEGORIES_PER_SCOPE) {
          setCreateError('tooManyCategories')
          return
        }
        if (totalCategoryCount(data) >= 400) {
          setCreateError('tooManyTotalCategories')
          return
        }
        const result = validateName(draft, categories, null)
        if (!result.ok) {
          setCreateError(result.error)
          return
        }
        store.edit((next) => {
          const list = Array.isArray(next.sessionCategories[workspaceId])
            ? next.sessionCategories[workspaceId]
            : (next.sessionCategories[workspaceId] = [])
          if (list.length >= MAX_CATEGORIES_PER_SCOPE || totalCategoryCount(next) >= 400) return false
          list.push({
            id: makeId('sc'),
            name: result.name,
            sessionIds: [],
            collapsed: false,
            createdAt: Date.now(),
          })
        })
        cancelCreate()
      }
      const moveSession = (sessionId, targetCategoryId) => {
        store.edit((next) => {
          const list = Array.isArray(next.sessionCategories[workspaceId])
            ? next.sessionCategories[workspaceId]
            : (next.sessionCategories[workspaceId] = [])
          for (const category of list) {
            category.sessionIds = category.sessionIds.filter(id => id !== sessionId)
          }
          if (targetCategoryId !== null) {
            const target = list.find(category => category.id === targetCategoryId)
            if (target && !target.sessionIds.includes(sessionId)) target.sessionIds.push(sessionId)
          }
          if (list.length === 0) delete next.sessionCategories[workspaceId]
        })
      }

      return h(Fragment, null,
        h('div', { className: 'dsh-sc-workspace-summary' },
          h('span', { className: 'dsh-sc-row-icon', 'aria-hidden': true }, h(IconFolder, { size: 15 })),
          h('span', { className: 'dsh-sc-workspace-path', title: workspace.path }, workspace.path || workspaceDisplayName(workspace, t)),
          h('span', { className: 'dsh-sc-count' }, countSessionsLabel(t, sessions.length)),
        ),
        h('p', { className: 'dsh-sc-hint' }, t('hintSessions')),
        creating
          ? h('form', { className: 'dsh-sc-create-form', onSubmit: submitCreate },
            h('input', {
              ref: createInputRef,
              className: 'dsh-sc-input',
              value: draft,
              maxLength: MAX_NAME_LENGTH,
              placeholder: t('namePlaceholder'),
              'aria-label': t('newSessionCategory'),
              'aria-invalid': createError ? 'true' : undefined,
              'aria-describedby': createError ? 'dsh-sc-sc-create-error' : undefined,
              onChange: (event) => {
                setDraft(event.target.value)
                if (createError) setCreateError(null)
              },
              onKeyDown: (event) => handleInlineKeyDown(event, cancelCreate),
            }),
            h('button', { type: 'submit', className: 'dsh-sc-btn is-primary' }, h(IconCheck, { size: 14 }), h('span', null, t('create'))),
            h('button', { type: 'button', className: 'dsh-sc-btn', onClick: cancelCreate }, h('span', null, t('cancel'))),
          )
          : h('button', { ref: createButtonRef, type: 'button', className: 'dsh-sc-btn is-primary dsh-sc-create-trigger', onClick: openCreate },
            h(IconPlus, { size: 14 }),
            h('span', null, t('newSessionCategory')),
          ),
        createError && creating
          ? h('p', { id: 'dsh-sc-sc-create-error', className: 'dsh-sc-form-error', role: 'alert' }, t(createError))
          : null,
        categories.length === 0
          ? h('div', { className: 'dsh-sc-inline-empty' },
            h('p', { className: 'dsh-sc-inline-empty-title' }, t('noSessionCategories')),
            h('p', { className: 'dsh-sc-inline-empty-hint' }, t('noSessionCategoriesHint')),
          )
          : null,
        categories.map((category) => {
          const members = category.sessionIds.map(sessionId => sessionById.get(sessionId)).filter(Boolean)
          return h(CategoryCard, {
            key: category.id,
            t,
            category,
            categories,
            countText: countSessionsLabel(t, members.length),
            emptyText: t('emptySessionCategory'),
            idPrefix: `dsh-sc-sc-${workspaceId}-${category.id}`,
            onToggle: () => {
              store.edit((next) => {
                const list = next.sessionCategories[workspaceId]
                if (!Array.isArray(list)) return false
                const target = list.find(item => item.id === category.id)
                if (target) target.collapsed = !target.collapsed
              })
            },
            onRename: (name) => {
              store.edit((next) => {
                const list = next.sessionCategories[workspaceId]
                if (!Array.isArray(list)) return false
                const target = list.find(item => item.id === category.id)
                if (target) target.name = name
              })
            },
            onRequestDelete: () => onRequestDelete(workspaceId, category.id),
          }, members.map(session => h(SessionRow, {
            key: session.id,
            t,
            session,
            categoryId: category.id,
            categories,
            archived: archivedSet.has(session.id),
            highlighted: highlightSessionId === session.id,
            onMove: targetCategoryId => moveSession(session.id, targetCategoryId),
          })))
        }),
        h('section', { className: 'dsh-sc-uncat' },
          h('div', { className: 'dsh-sc-uncat-head' },
            h('span', { className: 'dsh-sc-uncat-title' }, t('uncategorizedSessions')),
            h('span', { className: 'dsh-sc-count' }, countSessionsLabel(t, unassignedSessions.length)),
          ),
          h('div', { className: 'dsh-sc-list' },
            unassignedSessions.length > 0
              ? unassignedSessions.map(session => h(SessionRow, {
                key: session.id,
                t,
                session,
                categoryId: null,
                categories,
                archived: archivedSet.has(session.id),
                highlighted: highlightSessionId === session.id,
                onMove: targetCategoryId => moveSession(session.id, targetCategoryId),
              }))
              : h('p', { className: 'dsh-sc-empty-line' }, sessions.length === 0 ? t('noSessionsInWorkspace') : t('allSessionsCategorized')),
          ),
        ),
      )
    }

    function SessionCategoriesTab({
      t, data, workspaces, sessionList, archivedSet, activeWorkspaceId, onSelectWorkspace, store, onRequestDelete, focusSessionId,
    }) {
      if (workspaces.length === 0) {
        return h(EmptyState, {
          icon: h(IconFolder, { size: 22 }),
          title: t('noWorkspaces'),
          hint: t('noWorkspacesHint'),
        })
      }
      const active = workspaces.find(workspace => workspace.workspaceId === activeWorkspaceId) || workspaces[0]
      return h(Fragment, null,
        h('div', { className: 'dsh-sc-picker' },
          h('label', { className: 'dsh-sc-picker-label', htmlFor: 'dsh-sc-workspace-select' }, t('workspaceLabel')),
          h('select', {
            id: 'dsh-sc-workspace-select',
            className: 'dsh-sc-select dsh-sc-workspace-select',
            value: active.workspaceId,
            'aria-label': t('workspacePickerAria'),
            onChange: event => onSelectWorkspace(event.target.value),
          }, workspaces.map(workspace => h('option', { key: workspace.workspaceId, value: workspace.workspaceId }, workspaceDisplayName(workspace, t)))),
        ),
        h(SessionWorkspaceView, {
          key: active.workspaceId,
          t,
          data,
          workspace: active,
          sessionList,
          archivedSet,
          store,
          onRequestDelete,
          focusSessionId: active.workspaceId === activeWorkspaceId ? focusSessionId : null,
        }),
      )
    }

    function SaveBanner({ t, saveError, onRetry, onDismiss }) {
      if (!saveError) return null
      const conflict = saveError.code === 'conflict'
      return h('div', { className: 'dsh-sc-banner', role: 'alert' },
        h('span', { className: 'dsh-sc-banner-icon', 'aria-hidden': true }, h(IconAlert, { size: 15 })),
        h('div', { className: 'dsh-sc-banner-copy' },
          h('strong', null, conflict ? t('conflictTitle') : t('saveErrorTitle')),
          h('span', null, conflict ? t('conflict') : t('saveError', { message: saveError.message || t('unknownError') })),
        ),
        h('div', { className: 'dsh-sc-banner-actions' },
          conflict
            ? h('button', { type: 'button', className: 'dsh-sc-btn is-small', onClick: onDismiss }, t('dismiss'))
            : h('button', { type: 'button', className: 'dsh-sc-btn is-small is-primary', onClick: onRetry }, t('retry')),
        ),
      )
    }

    function ConfirmDialog({
      t, confirm: request, data, workspaces, sessionList, archivedSessionIds, archiveSession,
      onClose, onRemoveWorkspaceCategory, onRemoveSessionCategory,
    }) {
      const workspace = request.kind === 'session'
        ? workspaces.find(item => item.workspaceId === request.workspaceId) || null
        : null
      const workspaceCategory = request.kind === 'workspace'
        ? data.workspaceCategories.find(item => item.id === request.categoryId) || null
        : null
      const sessionCategories = workspace ? (data.sessionCategories[workspace.workspaceId] || []) : []
      const sessionCategory = request.kind === 'session'
        ? sessionCategories.find(item => item.id === request.categoryId) || null
        : null
      const memberWorkspaces = workspaceCategory
        ? workspaceCategory.workspaceIds.map(workspaceId => workspaces.find(item => item.workspaceId === workspaceId)).filter(Boolean)
        : []
      const visibleSessions = workspace ? getWorkspaceSessions(workspace, sessionList) : []
      const visibleById = new Map(visibleSessions.map(session => [session.id, session]))
      const memberSessions = sessionCategory
        ? sessionCategory.sessionIds.map(sessionId => visibleById.get(sessionId)).filter(Boolean)
        : []
      const archivedLookup = new Set(archivedSessionIds || [])
      const unarchivedSessions = memberSessions.filter(session => !archivedLookup.has(session.id))
      const runningCount = unarchivedSessions.filter(session => session.running === true).length
      const archiveAvailable = unarchivedSessions.length > 0
      const missing = request.kind === 'workspace'
        ? workspaceCategory === null
        : workspace === null || sessionCategory === null

      const dialogRef = useRef(null)
      const [choice, setChoice] = useState('release')
      const [busy, setBusy] = useState(false)
      const [progress, setProgress] = useState({ done: 0, total: 0 })
      const [error, setError] = useState(null)

      useEffect(() => {
        if (missing && !busy) onClose()
      }, [missing, busy, onClose])

      useEffect(() => {
        if (!archiveAvailable && choice === 'archive') setChoice('release')
      }, [archiveAvailable, choice])

      useEffect(() => {
        if (!dialogRef.current) return
        const initial = dialogRef.current.querySelector('[data-autofocus]')
        if (initial && typeof initial.focus === 'function') initial.focus()
      }, [])

      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopImmediatePropagation()
            if (!busy) onClose()
            return
          }
          if (event.key !== 'Tab') return
          const root = dialogRef.current
          if (!root) return
          const focusable = getFocusable(root)
          event.stopImmediatePropagation()
          if (focusable.length === 0) {
            event.preventDefault()
            root.focus()
            return
          }
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = document.activeElement
          if (event.shiftKey) {
            if (active === first || active === root || !root.contains(active)) {
              event.preventDefault()
              last.focus()
            }
          } else if (active === last || active === root || !root.contains(active)) {
            event.preventDefault()
            first.focus()
          }
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
      }, [busy, onClose])

      if (missing) return null

      const isWorkspace = request.kind === 'workspace'
      const title = isWorkspace
        ? t('deleteWorkspaceTitle', { name: workspaceCategory.name })
        : t('deleteSessionTitle', { name: sessionCategory.name, workspace: workspaceDisplayName(workspace, t) })
      const body = isWorkspace
        ? t('deleteWorkspaceBody', {
          name: workspaceCategory.name,
          count: memberWorkspaces.length,
        })
        : t('deleteSessionBody', {
          name: sessionCategory.name,
          count: memberSessions.length,
        })
      const archiveMode = !isWorkspace && choice === 'archive'
      const confirmDisabled = busy || (archiveMode && !archiveAvailable)

      const confirm = async () => {
        if (busy) return
        if (isWorkspace) {
          onRemoveWorkspaceCategory(workspaceCategory.id)
          onClose()
          return
        }
        if (!archiveMode) {
          onRemoveSessionCategory(workspace.workspaceId, sessionCategory.id)
          onClose()
          return
        }
        const targets = unarchivedSessions.map(session => session.id)
        if (targets.length === 0) return
        setBusy(true)
        setError(null)
        setProgress({ done: 0, total: targets.length })
        try {
          let done = 0
          for (const sessionId of targets) {
            await archiveSession(sessionId, { stopActivity: true })
            done += 1
            setProgress({ done, total: targets.length })
          }
          onRemoveSessionCategory(workspace.workspaceId, sessionCategory.id)
          onClose()
        } catch (reason) {
          setError(reason && reason.message ? reason.message : String(reason))
          setBusy(false)
        }
      }

      const option = (value, tone, titleText, hintText, disabled, extras) => {
        const isDisabled = busy || disabled
        const selected = choice === value
        return h('button', {
          type: 'button',
          role: 'radio',
          'aria-checked': selected,
          'data-value': value,
          tabIndex: selected && !isDisabled ? 0 : -1,
          className: `dsh-sc-option${selected ? ' is-selected' : ''}${tone === 'danger' ? ' is-danger' : tone === 'warning' ? ' is-warning' : ''}`,
          disabled: isDisabled,
          onClick: () => setChoice(value),
          onKeyDown: (event) => {
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowDown' && event.key !== 'ArrowLeft' && event.key !== 'ArrowUp') return
            event.preventDefault()
            const next = value === 'release' ? 'archive' : 'release'
            if (next === 'archive' && !archiveAvailable) return
            setChoice(next)
            const group = event.currentTarget.parentElement
            const target = group
              ? Array.from(group.querySelectorAll('[role=radio]')).find(element => element.getAttribute('data-value') === next)
              : null
            if (target && typeof target.focus === 'function') target.focus()
          },
        },
        h('span', { className: 'dsh-sc-radio', 'aria-hidden': true }),
        h('span', { className: 'dsh-sc-option-copy' },
          h('strong', null, titleText),
          h('span', null, hintText),
          extras || null,
        ),
        )
      }

      const cancelLabel = t('cancel')
      const actionLabel = isWorkspace
        ? t('deleteWorkspaceAction')
        : archiveMode ? t('deleteSessionArchiveAction') : t('deleteSessionReleaseAction')

      return h('div', { className: 'dsh-sc-confirm-layer' },
        h('div', {
          className: 'dsh-sc-confirm-backdrop',
          'aria-hidden': true,
          onClick: () => { if (!busy) onClose() },
        }),
        h('div', {
          ref: dialogRef,
          className: 'dsh-sc-confirm',
          role: 'alertdialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dsh-sc-confirm-title',
          'aria-describedby': 'dsh-sc-confirm-desc',
          tabIndex: -1,
        },
          h('h2', { id: 'dsh-sc-confirm-title', className: 'dsh-sc-confirm-title' }, title),
          h('p', { id: 'dsh-sc-confirm-desc', className: 'dsh-sc-confirm-desc' }, body),
          !isWorkspace
            ? h('div', { className: 'dsh-sc-options', role: 'radiogroup', 'aria-label': t('deleteModeAria') },
              option('release', 'neutral', t('deleteReleaseOption'), t('deleteReleaseHint'), false, null),
              option('archive', 'warning', t('deleteArchiveOption'), t('deleteArchiveHint'), !archiveAvailable,
                h(Fragment, null,
                  runningCount > 0 && archiveAvailable
                    ? h('span', { className: 'dsh-sc-option-warn' }, t('deleteArchiveRunning', { count: runningCount }))
                    : null,
                  !archiveAvailable
                    ? h('span', { className: 'dsh-sc-option-note' }, t('deleteArchiveEmpty'))
                    : null,
                ),
              ),
            )
            : null,
          error
            ? h('p', { className: 'dsh-sc-confirm-error', role: 'alert' }, t('deleteFailed', { message: error }))
            : null,
          busy
            ? h('div', { className: 'dsh-sc-confirm-progress', role: 'status', 'aria-live': 'polite' },
              h('span', { className: 'dsh-sc-spinner', 'aria-hidden': true }),
              h('span', null, t('archiveProgress', { done: progress.done, total: progress.total })),
            )
            : null,
          h('div', { className: 'dsh-sc-confirm-actions' },
            h('button', {
              type: 'button',
              className: 'dsh-sc-btn',
              'data-autofocus': '',
              disabled: busy,
              onClick: onClose,
            }, cancelLabel),
            h('button', {
              type: 'button',
              className: `dsh-sc-btn ${archiveMode ? 'is-warning' : isWorkspace ? 'is-danger' : 'is-primary'}`,
              disabled: confirmDisabled,
              onClick: confirm,
            }, actionLabel),
          ),
        ),
      )
    }

    /**
     * Persistent module switcher above the sidebar workspace region. The
     * "原始" module renders DSH's native workspace browser; the "归类" module
     * renders this plugin's categorized browser.
     */
    function ModuleTabsOverlay({ t, module, onSelect }) {
      const [rect, setRect] = useState(null)
      useEffect(() => {
        let disposed = false
        let observer = null
        let retry = null
        let target = null
        let anchor = null
        const clearAnchor = () => {
          if (anchor !== null) anchor.removeAttribute('data-dsh-sc-tabs-anchor')
          anchor = null
        }
        const update = () => {
          if (anchor === null) return
          const r = anchor.getBoundingClientRect()
          const next = { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width) }
          setRect(prev => (prev && prev.left === next.left && prev.top === next.top && prev.width === next.width ? prev : next))
        }
        const attach = () => {
          if (disposed) return
          const host = document.querySelector('#root [data-slot="sidebar.workspaces"]')
          if (!host) {
            retry = setTimeout(attach, 250)
            return
          }
          let nextAnchor = host
          while (nextAnchor.parentElement && nextAnchor.parentElement !== document.body
            && nextAnchor.getBoundingClientRect().width === 0) {
            nextAnchor = nextAnchor.parentElement
          }
          if (nextAnchor.getBoundingClientRect().width === 0) {
            retry = setTimeout(attach, 250)
            return
          }
          clearAnchor()
          anchor = nextAnchor
          target = anchor
          anchor.setAttribute('data-dsh-sc-tabs-anchor', '')
          update()
          observer = new ResizeObserver(update)
          observer.observe(anchor)
          window.addEventListener('resize', update)
          window.addEventListener('scroll', update, true)
        }
        attach()
        return () => {
          disposed = true
          if (retry !== null) clearTimeout(retry)
          if (observer !== null) observer.disconnect()
          window.removeEventListener('resize', update)
          window.removeEventListener('scroll', update, true)
          clearAnchor()
        }
      }, [module])

      const visible = rect !== null && rect.width >= 140
      useEffect(() => {
        document.documentElement.classList.toggle('dsh-sc-module-tabs-active', visible)
        return () => { document.documentElement.classList.remove('dsh-sc-module-tabs-active') }
      }, [visible])

      if (!visible) return null
      return h('div', {
        className: 'dsh-sc-module-tabs-overlay',
        style: { left: `${rect.left + 6}px`, top: `${rect.top}px`, width: `${rect.width - 12}px` },
        role: 'tablist',
        'aria-label': t('browserModuleAria'),
      },
        h('button', {
          type: 'button',
          role: 'tab',
          className: 'dsh-sc-bw-module',
          'aria-selected': module === 'workspaces',
          onClick: () => onSelect('workspaces'),
        }, h(IconFolder, { size: 13 }), h('span', null, t('browserModuleWorkspaces'))),
        h('button', {
          type: 'button',
          role: 'tab',
          className: 'dsh-sc-bw-module',
          'aria-selected': module === 'categories',
          onClick: () => onSelect('categories'),
        }, h(IconTag, { size: 13 }), h('span', null, t('browserModuleCategories'))),
      )
    }

    function ManagerOverlay(props) {
      const t = translator(props)
      const state = useStore()
      const items = props.useWorkspaces(selectWorkspaceItems) || []
      const archivedSessionIds = props.useWorkspaces(selectArchivedSessionIds) || []
      const workspacePhase = props.useWorkspaces(selectWorkspacePhase)
      const sessionList = props.useSessions(selectSessionList)
      const [confirmRequest, setConfirmRequest] = useState(null)
      const panelRef = useRef(null)
      const confirmReturnFocusRef = useRef(null)
      const confirmOpenRef = useRef(false)
      confirmOpenRef.current = confirmRequest !== null
      const archivedSet = useMemo(() => new Set(archivedSessionIds), [archivedSessionIds])
      const closeConfirm = useCallback(() => setConfirmRequest(null), [])
      const openConfirm = (request) => {
        const active = document.activeElement
        confirmReturnFocusRef.current = active && typeof active.focus === 'function' ? active : null
        setConfirmRequest(request)
      }

      useEffect(() => {
        if (!state.open || confirmRequest !== null) return undefined
        const frame = requestAnimationFrame(() => {
          const target = confirmReturnFocusRef.current
          confirmReturnFocusRef.current = null
          if (target && target.isConnected) {
            try { target.focus() } catch {}
          } else if (panelRef.current) {
            panelRef.current.focus()
          }
        })
        return () => cancelAnimationFrame(frame)
      }, [state.open, confirmRequest])

      useEffect(() => {
        if (state.open) return
        confirmReturnFocusRef.current = null
        if (confirmRequest !== null) setConfirmRequest(null)
      }, [state.open, confirmRequest])

      useEffect(() => {
        if (!state.open) return undefined
        const onKeyDown = (event) => {
          if (event.defaultPrevented) return
          if (event.key === 'Escape') {
            if (confirmOpenRef.current) return
            event.preventDefault()
            store.closePanel()
            return
          }
          if (event.key !== 'Tab' || confirmOpenRef.current) return
          const root = panelRef.current
          if (!root) return
          const focusable = getFocusable(root)
          if (focusable.length === 0) {
            event.preventDefault()
            root.focus()
            return
          }
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = document.activeElement
          if (event.shiftKey) {
            if (active === first || active === root || !root.contains(active)) {
              event.preventDefault()
              last.focus()
            }
          } else if (active === last || active === root || !root.contains(active)) {
            event.preventDefault()
            first.focus()
          }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [state.open])

      const onTabKeyDown = (event) => {
        let next = null
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          next = state.tab === 'workspaces' ? 'sessions' : 'workspaces'
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          next = state.tab === 'workspaces' ? 'sessions' : 'workspaces'
        } else if (event.key === 'Home') {
          next = 'workspaces'
        } else if (event.key === 'End') {
          next = 'sessions'
        }
        if (next === null) return
        event.preventDefault()
        store.setTab(next)
        requestAnimationFrame(() => {
          const tab = document.getElementById(`dsh-sc-tab-${next}`)
          if (tab) tab.focus()
        })
      }

      let body = null
      if (state.phase === 'loading') {
        body = h(EmptyState, { icon: h('span', { className: 'dsh-sc-spinner' }), title: t('loading') })
      } else if (state.phase === 'error') {
        body = h(EmptyState, {
          icon: h(IconAlert, { size: 22 }),
          tone: 'error',
          title: t('loadError'),
          hint: t('loadErrorHint'),
          detail: state.loadError,
          action: h('button', { type: 'button', className: 'dsh-sc-btn is-primary', onClick: store.retryLoad }, t('retry')),
        })
      } else if (!isReadyPhase(workspacePhase)) {
        body = h(EmptyState, { icon: h('span', { className: 'dsh-sc-spinner' }), title: t('dataLoading') })
      } else if (state.tab === 'sessions' && !isReadyPhase(sessionList.phase)) {
        body = h(EmptyState, { icon: h('span', { className: 'dsh-sc-spinner' }), title: t('dataLoading') })
      } else if (state.tab === 'workspaces') {
        body = h(WorkspaceCategoriesTab, {
          t,
          data: state.data,
          workspaces: items,
          store,
          onRequestDelete: (categoryId) => openConfirm({ kind: 'workspace', categoryId }),
        })
      } else {
        body = h(SessionCategoriesTab, {
          t,
          data: state.data,
          workspaces: items,
          sessionList,
          archivedSet,
          activeWorkspaceId: state.activeWorkspaceId,
          focusSessionId: state.focusSessionId,
          onSelectWorkspace: (workspaceId) => store.setActiveWorkspace(workspaceId),
          store,
          onRequestDelete: (workspaceId, categoryId) => openConfirm({ kind: 'session', workspaceId, categoryId }),
        })
      }

      const confirmOpen = confirmRequest !== null
      const removeWorkspaceCategory = (categoryId) => {
        store.edit((next) => {
          next.workspaceCategories = next.workspaceCategories.filter(category => category.id !== categoryId)
        })
      }
      const removeSessionCategory = (workspaceId, categoryId) => {
        store.edit((next) => {
          const list = next.sessionCategories[workspaceId]
          if (!Array.isArray(list)) return false
          const remaining = list.filter(category => category.id !== categoryId)
          if (remaining.length > 0) next.sessionCategories[workspaceId] = remaining
          else delete next.sessionCategories[workspaceId]
        })
      }

      let status = null
      if (state.phase === 'ready') {
        if (state.saving) {
          status = h('div', { className: 'dsh-sc-status', role: 'status', 'aria-live': 'polite' },
            h('span', { className: 'dsh-sc-spinner', 'aria-hidden': true }),
            h('span', null, t('saving')),
          )
        } else if (state.saveError) {
          const conflict = state.saveError.code === 'conflict'
          status = h('div', { className: `dsh-sc-status ${conflict ? 'is-warning' : 'is-error'}`, role: 'status', 'aria-live': 'polite' },
            h(IconAlert, { size: 14 }),
            h('span', null, conflict ? t('conflictFooter') : t('saveErrorShort')),
          )
        } else if (state.savedOnce) {
          status = h('div', { className: 'dsh-sc-status is-saved', role: 'status', 'aria-live': 'polite' },
            h(IconCheck, { size: 14 }),
            h('span', null, t('saved')),
          )
        } else {
          status = h('div', { className: 'dsh-sc-status', role: 'status', 'aria-live': 'polite' },
            h('span', null, t('autoSaveHint')),
          )
        }
      }

      const confirmKey = confirmRequest === null
        ? 'none'
        : confirmRequest.kind === 'workspace'
          ? `workspace:${confirmRequest.categoryId}`
          : `session:${confirmRequest.workspaceId}:${confirmRequest.categoryId}`

      return h(Fragment, null,
        h('style', { 'data-dsh-session-categories-style': '' }, CSS),
        state.open
          ? h('div', { className: 'dsh-sc-layer' },
            h('div', {
              className: 'dsh-sc-backdrop',
              'aria-hidden': true,
              onClick: () => { if (!confirmOpenRef.current) store.closePanel() },
            }),
            h('aside', {
              ref: panelRef,
              id: 'dsh-sc-panel',
              className: 'dsh-sc-panel',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-labelledby': 'dsh-sc-title',
              'aria-hidden': confirmOpen ? 'true' : undefined,
              tabIndex: -1,
            },
              h('div', { className: 'dsh-sc-header' },
                h('div', { className: 'dsh-sc-heading' },
                  h('span', { className: 'dsh-sc-mark', 'aria-hidden': true }, h(IconLayers, { size: 17 })),
                  h('div', { className: 'dsh-sc-heading-copy' },
                    h('h2', { id: 'dsh-sc-title', className: 'dsh-sc-title' }, t('title')),
                    h('p', { className: 'dsh-sc-subtitle' }, t('subtitle')),
                  ),
                ),
                h('button', {
                  type: 'button',
                  className: 'dsh-sc-icon-btn dsh-sc-close',
                  'aria-label': t('close'),
                  title: t('close'),
                  onClick: store.closePanel,
                }, h(IconClose, { size: 16 })),
              ),
              h('div', { className: 'dsh-sc-tabs', role: 'tablist', 'aria-label': t('title') },
                ['workspaces', 'sessions'].map((id) => {
                  const selected = state.tab === id
                  return h('button', {
                    key: id,
                    id: `dsh-sc-tab-${id}`,
                    type: 'button',
                    role: 'tab',
                    className: 'dsh-sc-tab',
                    'aria-selected': selected,
                    'aria-controls': 'dsh-sc-panel-body',
                    tabIndex: selected ? 0 : -1,
                    onClick: () => store.setTab(id),
                    onKeyDown: onTabKeyDown,
                  }, id === 'workspaces' ? t('tabWorkspaces') : t('tabSessions'))
                }),
              ),
              h('div', {
                className: 'dsh-sc-body',
                id: 'dsh-sc-panel-body',
                role: 'tabpanel',
                'aria-labelledby': `dsh-sc-tab-${state.tab}`,
              },
                h(SaveBanner, {
                  t,
                  saveError: state.saveError,
                  onRetry: store.retrySave,
                  onDismiss: store.dismissSaveError,
                }),
                body,
              ),
              h('div', { className: 'dsh-sc-footer' }, status),
            ),
          )
          : null,
        confirmRequest !== null
          ? h(ConfirmDialog, {
            key: confirmKey,
            t,
            confirm: confirmRequest,
            data: state.data,
            workspaces: items,
            sessionList,
            archivedSessionIds,
            archiveSession: props.archiveSession,
            onClose: closeConfirm,
            onRemoveWorkspaceCategory: removeWorkspaceCategory,
            onRemoveSessionCategory: removeSessionCategory,
          })
          : null,
      )
    }

    function FooterAction(props) {
      const t = translator(props)
      const state = useStore()
      const wide = props.wide === true
      const label = t('open')
      return h('button', {
        type: 'button',
        className: `dsh-sc-footer-trigger${wide ? ' is-wide' : ''}`,
        'aria-label': t('footerAria'),
        'aria-haspopup': 'dialog',
        'aria-expanded': state.open,
        'aria-controls': state.open ? 'dsh-sc-panel' : undefined,
        title: wide ? undefined : label,
        onClick: () => store.togglePanel({ tab: store.getSnapshot().lastTab }),
      },
        h(IconLayers, { size: 16 }),
        wide ? h('span', null, label) : null,
      )
    }

    function SessionCategoryMenuItem(props) {
      const t = translator(props)
      const items = props.useWorkspaces(selectWorkspaceItems) || []
      const menuState = typeof props.useMenuOpenState === 'function' ? props.useMenuOpenState() : null
      const closeMenu = menuState && typeof menuState[1] === 'function' ? menuState[1] : null
      const workspace = items.find(item => item.sessionIds.includes(props.sessionId))
      if (!workspace) return null
      return h('button', {
        type: 'button',
        role: 'menuitem',
        className: 'dsh-sc-menu-item',
        onClick: () => {
          if (closeMenu) closeMenu(false)
          store.openPanel({
            tab: 'sessions',
            workspaceId: workspace.workspaceId,
            sessionId: props.sessionId,
          })
        },
      }, h(IconTag, { size: 14 }), h('span', null, t('menuItem')))
    }

    const BROWSER_COLLAPSE_KEY = 'dsh-session-categories.browser-collapse.v1'
    const BROWSER_MODULE_KEY = 'dsh-session-categories.browser-module.v1'

    function readBrowserCollapse() {
      try {
        const raw = JSON.parse(window.localStorage.getItem(BROWSER_COLLAPSE_KEY) || '{}')
        if (!isRecord(raw)) return { workspaces: {}, ungroupedSessions: false, archived: true }
        return {
          workspaces: isRecord(raw.workspaces) ? raw.workspaces : {},
          ungroupedSessions: raw.ungroupedSessions === true,
          archived: raw.archived === undefined ? true : raw.archived === true,
        }
      } catch {
        return { workspaces: {}, ungroupedSessions: false, archived: true }
      }
    }

    function writeBrowserCollapse(value) {
      try {
        window.localStorage.setItem(BROWSER_COLLAPSE_KEY, JSON.stringify(value))
      } catch {}
    }

    function readBrowserModule() {
      try {
        return window.localStorage.getItem(BROWSER_MODULE_KEY) === 'categories' ? 'categories' : 'workspaces'
      } catch {
        return 'workspaces'
      }
    }

    function writeBrowserModule(value) {
      try {
        window.localStorage.setItem(BROWSER_MODULE_KEY, value === 'categories' ? 'categories' : 'workspaces')
      } catch {}
    }

    function browserSessionTitle(session, t) {
      return session.blank === true ? t('browserNewSession') : (session.title || t('untitled'))
    }

    function workspaceDisplayName(workspace, t) {
      const stored = workspace && typeof workspace.title === 'string' ? workspace.title : ''
      if (stored === 'default-workspace') return t('browserDefaultWorkspace')
      return stored || (workspace && workspace.path) || ''
    }

    function matchesQuery(value, q) {
      return typeof value === 'string' && value.toLowerCase().includes(q)
    }

    function sortBrowserSessions(sessions, pinnedSet) {
      return [...sessions].sort((left, right) => {
        const leftPinned = pinnedSet.has(left.id) ? 1 : 0
        const rightPinned = pinnedSet.has(right.id) ? 1 : 0
        if (leftPinned !== rightPinned) return rightPinned - leftPinned
        return (right.updatedAt || 0) - (left.updatedAt || 0)
      })
    }

    function relativeSessionTime(value, t, now) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return ''
      const minutes = Math.floor(Math.max(0, now - value) / 60000)
      if (minutes < 1) return t('browserJustNow')
      if (minutes < 60) return t('browserMinutesAgo', { count: minutes })
      const hours = Math.floor(minutes / 60)
      if (hours < 24) return t('browserHoursAgo', { count: hours })
      const days = Math.floor(hours / 24)
      if (days < 7) return t('browserDaysAgo', { count: days })
      return formatTime(value)
    }

    /**
     * Fold the live workspace/session snapshots and category data into the
     * browser tree. No React state is touched here; pure inputs in, tree out.
     */
    function buildBrowserModel({
      t, data, workspaces, sessionList, archivedSessionIds, pinnedSessionIds, query,
    }) {
      const q = query.trim().toLowerCase()
      const searching = q.length > 0
      const byId = sessionList && isRecord(sessionList.byId) ? sessionList.byId : {}
      const listedIds = sessionList && Array.isArray(sessionList.ids) ? sessionList.ids : []
      const archivedSet = new Set(archivedSessionIds || [])
      const pinnedSet = new Set(pinnedSessionIds || [])
      const workspaceItems = workspaces || []
      const wsById = new Map(workspaceItems.map(workspace => [workspace.workspaceId, workspace]))
      const placedSessionIds = new Set()
      for (const workspace of workspaceItems) {
        for (const id of workspace.sessionIds || []) placedSessionIds.add(id)
      }
      const currentSummary = Object.values(byId).find(session => (
        session && isRecord(session.retainedBy) && (session.retainedBy.mainView || 0) > 0
      ))
      const currentSessionId = currentSummary ? currentSummary.id : null
      const isOrdinary = session => session !== undefined
        && session.origin !== 'subagent' && session.origin !== 'side'

      const buildWorkspaceNode = (workspace, categorized) => {
        const workspaceTitle = workspaceDisplayName(workspace, t)
        const workspaceMatches = !searching
          || matchesQuery(workspaceTitle, q)
          || matchesQuery(workspace.title || '', q)
          || matchesQuery(workspace.path || '', q)
        const visible = []
        for (const id of workspace.sessionIds || []) {
          const session = byId[id]
          if (!isOrdinary(session)) continue
          if (archivedSet.has(id)) continue
          if (session.blank === true && id !== currentSessionId) continue
          const title = browserSessionTitle(session, t)
          if (searching && !workspaceMatches && !matchesQuery(title, q) && !matchesQuery(session.title || '', q)) continue
          visible.push(session)
        }
        if (searching && !workspaceMatches && visible.length === 0) return null
        const sorted = sortBrowserSessions(visible, pinnedSet)
        if (!categorized) {
          return {
            workspace,
            workspaceMatches,
            groups: [],
            unassignedSessions: sorted,
            visibleCount: sorted.length,
            hasCategories: false,
          }
        }
        const categories = Array.isArray(data.sessionCategories[workspace.workspaceId])
          ? data.sessionCategories[workspace.workspaceId]
          : []
        const membership = new Map()
        for (const category of categories) {
          for (const id of category.sessionIds || []) {
            if (!membership.has(id)) membership.set(id, category.id)
          }
        }
        const grouped = new Map()
        for (const session of sorted) {
          const categoryId = membership.get(session.id)
          if (categoryId === undefined) continue
          const bucket = grouped.get(categoryId)
          if (bucket) bucket.push(session)
          else grouped.set(categoryId, [session])
        }
        const groups = []
        for (const category of categories) {
          const members = grouped.get(category.id)
          if (!members || members.length === 0) continue
          groups.push({ category, sessions: sortBrowserSessions(members, pinnedSet) })
        }
        return {
          workspace,
          workspaceMatches,
          groups,
          unassignedSessions: [],
          visibleCount: sorted.length,
          hasCategories: groups.length > 0,
        }
      }

      const plainNodeCache = new Map()
      const plainNodeFor = (workspace) => {
        const id = workspace.workspaceId
        if (!plainNodeCache.has(id)) plainNodeCache.set(id, buildWorkspaceNode(workspace, false))
        return plainNodeCache.get(id) || null
      }
      const categorizedNodeCache = new Map()
      const categorizedNodeFor = (workspace) => {
        const id = workspace.workspaceId
        if (!categorizedNodeCache.has(id)) categorizedNodeCache.set(id, buildWorkspaceNode(workspace, true))
        return categorizedNodeCache.get(id) || null
      }

      const plainWorkspaceNodes = workspaceItems.map(plainNodeFor).filter(Boolean)
      const workspaceCategoryGroups = []
      for (const category of data.workspaceCategories || []) {
        const allInCategory = (category.workspaceIds || [])
          .map(workspaceId => wsById.get(workspaceId))
          .filter(Boolean)
        if (allInCategory.length === 0) continue
        const workspacesInGroup = allInCategory.map(categorizedNodeFor).filter(Boolean)
        if (searching && workspacesInGroup.length === 0) continue
        workspaceCategoryGroups.push({
          category,
          totalWorkspaces: allInCategory.length,
          workspaces: workspacesInGroup,
        })
      }

      const ungroupedSessions = []
      for (const id of listedIds) {
        const session = byId[id]
        if (!isOrdinary(session) || placedSessionIds.has(id) || archivedSet.has(id)) continue
        if (session.blank === true && id !== currentSessionId) continue
        if (searching && !matchesQuery(browserSessionTitle(session, t), q) && !matchesQuery(session.title || '', q)) continue
        ungroupedSessions.push(session)
      }
      const sortedUngrouped = sortBrowserSessions(ungroupedSessions, pinnedSet)

      const archivedSessions = []
      for (const id of listedIds) {
        const session = byId[id]
        if (!isOrdinary(session) || !archivedSet.has(id)) continue
        if (session.blank === true) continue
        if (searching && !matchesQuery(browserSessionTitle(session, t), q) && !matchesQuery(session.title || '', q)) continue
        archivedSessions.push(session)
      }
      archivedSessions.sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0))

      const totalMatchesWorkspaces = plainWorkspaceNodes.length + sortedUngrouped.length + archivedSessions.length
      let totalMatchesCategories = 0
      for (const group of workspaceCategoryGroups) totalMatchesCategories += group.workspaces.length

      return {
        searching,
        plainWorkspaceNodes,
        workspaceCategoryGroups,
        ungroupedSessions: sortedUngrouped,
        archivedSessions,
        currentSessionId,
        totalMatchesWorkspaces,
        totalMatchesCategories,
      }
    }

    function BrowserSessionRow({
      t, session, selected, pinned, archived, now, renderFactorySlot, useContextMenu, onOpen, highlighted,
    }) {
      const { getTriggerProps } = useContextMenu()
      const menuOpener = useId()
      const title = browserSessionTitle(session, t)
      const target = session.blank === true
        ? undefined
        : { kind: 'session', value: { sessionId: session.id, displayTitle: session.title || title } }
      const triggerProps = getTriggerProps(target, {
        onKeyDown: (event) => {
          if (event.target !== event.currentTarget) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          event.preventDefault()
          if (!archived) onOpen(session.id)
        },
      }, menuOpener)
      const menuButton = (!session.blank && typeof renderFactorySlot === 'function' && target !== undefined)
        ? renderFactorySlot('contextMenu.button', {
          target,
          label: t('browserSessionMenuAria', { name: title }),
          size: 'row',
          opener: menuOpener,
        })
        : null
      return h('div', {
        className: `dsh-sc-bw-session${selected ? ' is-selected' : ''}${archived ? ' is-archived' : ''}${session.blank ? ' is-blank' : ''}${highlighted ? ' is-highlighted' : ''}`,
        'data-session-id': session.id,
        role: 'treeitem',
        'aria-selected': selected,
        'aria-disabled': archived ? true : undefined,
        title: archived ? t('browserArchivedHint') : undefined,
        ...triggerProps,
        onClick: () => { if (!archived) onOpen(session.id) },
      },
        h('span', { className: `dsh-sc-bw-dot${session.running ? ' is-running' : ''}`, 'aria-hidden': true }),
        h('span', { className: 'dsh-sc-bw-s-title' }, title),
        pinned && !archived ? h('span', { className: 'dsh-sc-bw-pin' }, t('browserPinned')) : null,
        !session.blank ? h('span', { className: 'dsh-sc-bw-meta' }, relativeSessionTime(session.updatedAt, t, now)) : null,
        menuButton !== null
          ? h('span', { className: 'dsh-sc-bw-row-actions', onClick: event => event.stopPropagation() }, menuButton)
          : null,
      )
    }

    function BrowserWorkspaceNode({
      t, node, now, sessionsReady, searching, workspaceCollapsed, renderFactorySlot, useContextMenu,
      onToggleWorkspace, onToggleSessionCategory, onNewSession, onOpenSession,
    }) {
      const workspace = node.workspace
      const workspaceId = workspace.workspaceId
      const title = workspaceDisplayName(workspace, t)
      const expanded = searching || !workspaceCollapsed
      const { getTriggerProps } = useContextMenu()
      const menuOpener = useId()
      const target = {
        kind: 'workspace',
        value: { workspaceId, path: workspace.path || '', displayTitle: title },
      }
      const triggerProps = getTriggerProps(target, {
        onKeyDown: (event) => {
          if (event.target !== event.currentTarget) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          event.preventDefault()
          onToggleWorkspace(workspaceId)
        },
      }, menuOpener)
      const menuButton = typeof renderFactorySlot === 'function'
        ? renderFactorySlot('contextMenu.button', {
          target,
          label: t('browserWorkspaceMenuAria', { name: title }),
          size: 'row',
          opener: menuOpener,
        })
        : null
      const renderSession = session => h(BrowserSessionRow, {
        key: session.id,
        t,
        session,
        selected: session.id === node.currentSessionId,
        pinned: node.pinnedSet.has(session.id),
        archived: false,
        now,
        renderFactorySlot,
        useContextMenu,
        onOpen: onOpenSession,
      })

      const body = !expanded ? null : h('div', { className: 'dsh-sc-bw-ws-body' },
        !sessionsReady
          ? h('p', { className: 'dsh-sc-bw-empty' }, t('browserLoadingSessions'))
          : node.visibleCount === 0
            ? h('p', { className: 'dsh-sc-bw-empty' }, t('browserNoSessions'))
            : node.groups.length === 0 && node.unassignedSessions.length === 0
              ? h('p', { className: 'dsh-sc-bw-empty' }, t('browserNoCategorizedSessions'))
              : h(Fragment, null,
              node.groups.map((group) => {
                const groupExpanded = searching || !group.category.collapsed
                return h('div', { key: group.category.id, className: 'dsh-sc-bw-scat' },
                  h('button', {
                    type: 'button',
                    className: 'dsh-sc-bw-scat-toggle',
                    'aria-expanded': groupExpanded,
                    onClick: () => { onToggleSessionCategory(workspaceId, group.category.id) },
                  },
                    h('span', { className: `dsh-sc-bw-chevron${groupExpanded ? '' : ' is-collapsed'}`, 'aria-hidden': true }, h(IconChevron, { size: 11 })),
                    h('span', { className: 'dsh-sc-bw-scat-icon', 'aria-hidden': true }, h(IconTag, { size: 12 })),
                    h('span', { className: 'dsh-sc-bw-scat-name' }, group.category.name),
                    h('span', { className: 'dsh-sc-bw-count' }, String(group.sessions.length)),
                  ),
                  groupExpanded
                    ? h('div', { className: 'dsh-sc-bw-scat-body' }, group.sessions.map(renderSession))
                    : null,
                )
              }),
              node.unassignedSessions.length > 0
                ? h(Fragment, null,
                  node.hasCategories
                    ? h('div', { className: 'dsh-sc-bw-uncat-label' },
                      h('span', { className: 'dsh-sc-bw-uncat-name' }, t('browserUncategorizedSessions')),
                      h('span', { className: 'dsh-sc-bw-count' }, String(node.unassignedSessions.length)),
                    )
                    : null,
                  h('div', { className: 'dsh-sc-bw-uncat-list' }, node.unassignedSessions.map(renderSession)),
                )
                : null,
            ),
      )

      return h('div', { className: 'dsh-sc-bw-ws', 'data-workspace-id': workspaceId },
        h('div', {
          className: 'dsh-sc-bw-ws-row',
          role: 'treeitem',
          'aria-expanded': expanded,
          ...triggerProps,
          onClick: () => onToggleWorkspace(workspaceId),
        },
          h('span', { className: `dsh-sc-bw-chevron${expanded ? '' : ' is-collapsed'}`, 'aria-hidden': true }, h(IconChevron, { size: 12 })),
          h('span', { className: 'dsh-sc-bw-folder', 'aria-hidden': true }, h(IconFolder, { size: 15 })),
          h('span', { className: 'dsh-sc-bw-ws-title', title }, title),
          h('span', { className: 'dsh-sc-bw-row-actions', onClick: event => event.stopPropagation() },
            h('button', {
              type: 'button',
              className: 'dsh-sc-bw-iconbtn',
              'aria-label': t('browserNewSessionIn', { name: title }),
              title: t('browserNewSession'),
              onClick: (event) => {
                event.stopPropagation()
                onNewSession(workspaceId)
              },
            }, h(IconChatPlus, { size: 14 })),
            menuButton,
          ),
        ),
        body,
      )
    }

    function CategorizedWorkspaceBrowser(props) {
      const t = translator(props)
      const state = useStore()
      const items = props.useWorkspaces(selectWorkspaceItems) || []
      const archivedSessionIds = props.useWorkspaces(selectArchivedSessionIds) || []
      const pinnedSessionIds = props.useWorkspaces(selectPinnedSessionIds) || []
      const workspacePhase = props.useWorkspaces(selectWorkspacePhase)
      const sessionList = props.useSessions(selectSessionList)
      const [query, setQuery] = useState('')
      const [searchOpen, setSearchOpen] = useState(false)
      const [collapsed, setCollapsed] = useState(readBrowserCollapse)
      const module = state.module
      const [now, setNow] = useState(() => Date.now())
      const [addBusy, setAddBusy] = useState(false)
      const [addError, setAddError] = useState(null)
      const searchRef = useRef(null)
      const wide = props.wide !== false

      useEffect(() => {
        writeBrowserCollapse(collapsed)
      }, [collapsed])

      useEffect(() => {
        if (!searchOpen) return undefined
        const frame = requestAnimationFrame(() => {
          if (searchRef.current) searchRef.current.focus()
        })
        return () => cancelAnimationFrame(frame)
      }, [searchOpen])

      useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60000)
        return () => clearInterval(timer)
      }, [])

      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.altKey || event.shiftKey || !(event.ctrlKey || event.metaKey)) return
          if (typeof event.key !== 'string' || event.key.toLowerCase() !== 'k') return
          event.preventDefault()
          event.stopPropagation()
          setQuery('')
          setSearchOpen(true)
          if (!wide && typeof props.expandSidebar === 'function') props.expandSidebar()
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
      }, [wide])

      const pinnedSet = useMemo(() => new Set(pinnedSessionIds), [pinnedSessionIds])
      const browserModel = useMemo(
        () => buildBrowserModel({
          t, data: state.data, workspaces: items, sessionList, archivedSessionIds, pinnedSessionIds, query,
        }),
        [t, state.data, items, sessionList, archivedSessionIds, pinnedSessionIds, query],
      )

      const searching = browserModel.searching
      const activeTotalMatches = module === 'categories'
        ? browserModel.totalMatchesCategories
        : browserModel.totalMatchesWorkspaces
      const sessionsReady = isReadyPhase(sessionList.phase)
      const openSession = (sessionId) => {
        if (typeof props.openSession === 'function') props.openSession(sessionId)
      }
      const startSession = (workspaceId) => {
        if (typeof props.startSession === 'function') props.startSession(workspaceId)
      }
      const toggleWorkspace = (workspaceId) => {
        if (searching) return
        setCollapsed(previous => ({
          ...previous,
          workspaces: { ...previous.workspaces, [workspaceId]: previous.workspaces[workspaceId] !== true },
        }))
      }
      const toggleWorkspaceCategory = (categoryId) => {
        if (searching) return
        store.edit((next) => {
          const target = next.workspaceCategories.find(category => category.id === categoryId)
          if (target) target.collapsed = !target.collapsed
        })
      }
      const toggleSessionCategory = (workspaceId, categoryId) => {
        if (searching) return
        store.edit((next) => {
          const list = next.sessionCategories[workspaceId]
          if (!Array.isArray(list)) return false
          const target = list.find(category => category.id === categoryId)
          if (target) target.collapsed = !target.collapsed
        })
      }
      const addWorkspace = async () => {
        if (addBusy) return
        setAddBusy(true)
        setAddError(null)
        try {
          if (typeof props.pickDirectory !== 'function' || typeof props.createWorkspace !== 'function') {
            throw new Error('Workspace picker is unavailable')
          }
          const path = await props.pickDirectory()
          if (typeof path !== 'string' || path === '') return
          const created = await props.createWorkspace({ path })
          if (created && created.workspaceId) startSession(created.workspaceId)
        } catch (error) {
          setAddError(error && error.message ? error.message : String(error))
          if (!wide && typeof props.expandSidebar === 'function') props.expandSidebar()
        } finally {
          setAddBusy(false)
        }
      }

      if (!wide) {
        return h('div', { className: 'dsh-sc-bw-rail' },
          h('button', {
            type: 'button',
            className: 'dsh-sc-bw-rail-btn',
            'aria-label': t('browserSearch'),
            title: t('browserSearch'),
            onClick: () => {
              setQuery('')
              setSearchOpen(true)
              if (typeof props.expandSidebar === 'function') props.expandSidebar()
            },
          }, h(IconSearch, { size: 18 })),
          h('button', {
            type: 'button',
            className: 'dsh-sc-bw-rail-btn',
            'aria-label': t('browserAddWorkspace'),
            title: t('browserAddWorkspace'),
            disabled: addBusy,
            onClick: () => { void addWorkspace() },
          }, addBusy ? h('span', { className: 'dsh-sc-spinner', 'aria-hidden': true }) : h(IconFolderPlus, { size: 18 })),
        )
      }

      const header = h('div', { className: 'dsh-sc-bw-header' },
        h('span', { className: 'dsh-sc-bw-heading' }, module === 'categories' ? t('browserCategoriesTitle') : t('browserTitle')),
        h('div', { className: 'dsh-sc-bw-head-actions' },
          h('button', {
            type: 'button',
            className: 'dsh-sc-bw-iconbtn',
            'aria-label': t('browserSearch'),
            title: t('browserSearch'),
            'aria-expanded': searchOpen,
            onClick: () => {
              if (searchOpen) {
                setSearchOpen(false)
                setQuery('')
              } else {
                setSearchOpen(true)
              }
            },
          }, h(IconSearch, { size: 15 })),
          h('button', {
            type: 'button',
            className: 'dsh-sc-bw-iconbtn',
            'aria-label': t('browserManage'),
            title: t('browserManage'),
            onClick: () => store.openPanel({ tab: 'workspaces' }),
          }, h(IconLayers, { size: 15 })),
          h('button', {
            type: 'button',
            className: 'dsh-sc-bw-iconbtn',
            'aria-label': t('browserAddWorkspace'),
            title: addBusy ? t('browserAdding') : t('browserAddWorkspace'),
            disabled: addBusy,
            onClick: () => { void addWorkspace() },
          }, addBusy ? h('span', { className: 'dsh-sc-spinner', 'aria-hidden': true }) : h(IconFolderPlus, { size: 15 })),
        ),
      )

      const searchRow = searchOpen
        ? h('div', { className: 'dsh-sc-bw-search' },
          h('span', { className: 'dsh-sc-bw-search-icon', 'aria-hidden': true }, h(IconSearch, { size: 14 })),
          h('input', {
            ref: searchRef,
            className: 'dsh-sc-bw-search-input',
            value: query,
            placeholder: t('browserSearchPlaceholder'),
            'aria-label': t('browserSearch'),
            onChange: (event) => setQuery(event.target.value),
            onKeyDown: (event) => {
              if (event.key !== 'Escape') return
              event.preventDefault()
              event.stopPropagation()
              setSearchOpen(false)
              setQuery('')
            },
          }),
          h('button', {
            type: 'button',
            className: 'dsh-sc-bw-search-clear',
            'aria-label': t('browserClearSearch'),
            title: t('browserClearSearch'),
            onClick: () => {
              if (query !== '') {
                setQuery('')
                requestAnimationFrame(() => { if (searchRef.current) searchRef.current.focus() })
              } else {
                setSearchOpen(false)
              }
            },
          }, h(IconClose, { size: 13 })),
        )
        : null

      let errorRow = null
      if (addError !== null) {
        errorRow = h('div', { className: 'dsh-sc-bw-error', role: 'alert' },
          h('span', { className: 'dsh-sc-bw-error-icon', 'aria-hidden': true }, h(IconAlert, { size: 13 })),
          h('span', { className: 'dsh-sc-bw-error-text' }, t('browserAddFailed', { message: addError })),
          h('button', { type: 'button', className: 'dsh-sc-bw-error-close', 'aria-label': t('dismiss'), title: t('dismiss'), onClick: () => setAddError(null) }, h(IconClose, { size: 12 })),
        )
      } else if (state.phase === 'error') {
        errorRow = h('div', { className: 'dsh-sc-bw-error', role: 'alert' },
          h('span', { className: 'dsh-sc-bw-error-icon', 'aria-hidden': true }, h(IconAlert, { size: 13 })),
          h('span', { className: 'dsh-sc-bw-error-text' }, t('browserLoadCategoriesFailed')),
          h('button', { type: 'button', className: 'dsh-sc-bw-error-retry', onClick: store.retryLoad }, t('browserRetryLoad')),
        )
      }

      const renderWorkspace = node => h(BrowserWorkspaceNode, {
        key: node.workspace.workspaceId,
        t,
        node: { ...node, currentSessionId: browserModel.currentSessionId, pinnedSet },
        now,
        sessionsReady,
        searching,
        workspaceCollapsed: collapsed.workspaces[node.workspace.workspaceId] === true,
        renderFactorySlot: props.renderFactorySlot,
        useContextMenu: props.useContextMenu,
        onToggleWorkspace: toggleWorkspace,
        onToggleSessionCategory: toggleSessionCategory,
        onNewSession: startSession,
        onOpenSession: openSession,
      })

      const renderSession = (session, archived = false) => h(BrowserSessionRow, {
        key: session.id,
        t,
        session,
        selected: !archived && session.id === browserModel.currentSessionId,
        pinned: !archived && pinnedSet.has(session.id),
        archived,
        now,
        renderFactorySlot: props.renderFactorySlot,
        useContextMenu: props.useContextMenu,
        onOpen: openSession,
      })

      let content = null
      if (!isReadyPhase(workspacePhase)) {
        content = h('div', { className: 'dsh-sc-bw-state' },
          h('span', { className: 'dsh-sc-spinner', 'aria-hidden': true }),
          h('span', null, t('browserLoading')),
        )
      } else if (module === 'workspaces') {
        if (items.length === 0 && !searching) {
          content = h('div', { className: 'dsh-sc-bw-empty-state' },
            h('span', { className: 'dsh-sc-bw-empty-icon', 'aria-hidden': true }, h(IconFolder, { size: 22 })),
            h('p', { className: 'dsh-sc-bw-empty-title' }, t('browserNoWorkspaces')),
            h('p', { className: 'dsh-sc-bw-empty-hint' }, t('browserNoWorkspacesHint')),
          )
        } else if (searching && activeTotalMatches === 0) {
          content = h('div', { className: 'dsh-sc-bw-empty-state' },
            h('span', { className: 'dsh-sc-bw-empty-icon', 'aria-hidden': true }, h(IconSearch, { size: 20 })),
            h('p', { className: 'dsh-sc-bw-empty-title' }, t('browserNoResults')),
          )
        } else {
          const ungroupedExpanded = searching || !collapsed.ungroupedSessions
          const ungroupedSection = browserModel.ungroupedSessions.length === 0
            ? null
            : h('div', { className: 'dsh-sc-bw-wscat is-ungrouped' },
              h('div', { className: 'dsh-sc-bw-wscat-head' },
                h('button', {
                  type: 'button',
                  className: 'dsh-sc-bw-wscat-toggle',
                  'aria-expanded': ungroupedExpanded,
                  title: ungroupedExpanded ? t('browserCollapse') : t('browserExpand'),
                  onClick: () => {
                    if (searching) return
                    setCollapsed(previous => ({ ...previous, ungroupedSessions: !previous.ungroupedSessions }))
                  },
                },
                  h('span', { className: `dsh-sc-bw-chevron${ungroupedExpanded ? '' : ' is-collapsed'}`, 'aria-hidden': true }, h(IconChevron, { size: 12 })),
                  h('span', { className: 'dsh-sc-bw-cat-name' }, t('browserUngroupedSessions')),
                  h('span', { className: 'dsh-sc-bw-count' }, String(browserModel.ungroupedSessions.length)),
                ),
              ),
              ungroupedExpanded
                ? h('div', { className: 'dsh-sc-bw-wscat-body' }, browserModel.ungroupedSessions.map(session => renderSession(session)))
                : null,
            )

          const archivedExpanded = searching || !collapsed.archived
          const archivedSection = browserModel.archivedSessions.length === 0
            ? null
            : h('div', { className: 'dsh-sc-bw-wscat is-archived' },
              h('div', { className: 'dsh-sc-bw-wscat-head' },
                h('button', {
                  type: 'button',
                  className: 'dsh-sc-bw-wscat-toggle',
                  'aria-expanded': archivedExpanded,
                  title: archivedExpanded ? t('browserCollapse') : t('browserExpand'),
                  onClick: () => {
                    if (searching) return
                    setCollapsed(previous => ({ ...previous, archived: !previous.archived }))
                  },
                },
                  h('span', { className: `dsh-sc-bw-chevron${archivedExpanded ? '' : ' is-collapsed'}`, 'aria-hidden': true }, h(IconChevron, { size: 12 })),
                  h('span', { className: 'dsh-sc-bw-cat-name' }, t('browserArchivedSessions')),
                  h('span', { className: 'dsh-sc-bw-count' }, String(browserModel.archivedSessions.length)),
                ),
              ),
              archivedExpanded
                ? h('div', { className: 'dsh-sc-bw-wscat-body' }, browserModel.archivedSessions.map(session => renderSession(session, true)))
                : null,
            )

          content = h(Fragment, null,
            browserModel.plainWorkspaceNodes.map(renderWorkspace),
            ungroupedSection,
            archivedSection,
          )
        }
      } else {
        if (searching && activeTotalMatches === 0) {
          content = h('div', { className: 'dsh-sc-bw-empty-state' },
            h('span', { className: 'dsh-sc-bw-empty-icon', 'aria-hidden': true }, h(IconSearch, { size: 20 })),
            h('p', { className: 'dsh-sc-bw-empty-title' }, t('browserNoResults')),
          )
        } else if (browserModel.workspaceCategoryGroups.length === 0 && !searching) {
          content = h('div', { className: 'dsh-sc-bw-empty-state' },
            h('span', { className: 'dsh-sc-bw-empty-icon', 'aria-hidden': true }, h(IconTag, { size: 22 })),
            h('p', { className: 'dsh-sc-bw-empty-title' }, t('browserNoCategorizedContent')),
            h('p', { className: 'dsh-sc-bw-empty-hint' }, t('browserNoCategorizedContentHint')),
          )
        } else {
          const workspaceCategoryGroups = browserModel.workspaceCategoryGroups.map((group) => {
            const expanded = searching || !group.category.collapsed
            const count = searching ? group.workspaces.length : group.totalWorkspaces
            return h('div', { key: group.category.id, className: 'dsh-sc-bw-wscat' },
              h('div', { className: 'dsh-sc-bw-wscat-head' },
                h('button', {
                  type: 'button',
                  className: 'dsh-sc-bw-wscat-toggle',
                  'aria-expanded': expanded,
                  title: expanded ? t('browserCollapse') : t('browserExpand'),
                  onClick: () => toggleWorkspaceCategory(group.category.id),
                },
                  h('span', { className: `dsh-sc-bw-chevron${expanded ? '' : ' is-collapsed'}`, 'aria-hidden': true }, h(IconChevron, { size: 12 })),
                  h('span', { className: 'dsh-sc-bw-cat-name' }, group.category.name),
                  h('span', { className: 'dsh-sc-bw-count' }, String(count)),
                ),
                h('button', {
                  type: 'button',
                  className: 'dsh-sc-bw-iconbtn',
                  'aria-label': t('browserManageWorkspace'),
                  title: t('browserManage'),
                  onClick: () => store.openPanel({ tab: 'workspaces' }),
                }, h(IconLayers, { size: 14 })),
              ),
              expanded
                ? h('div', { className: 'dsh-sc-bw-wscat-body' }, group.workspaces.map(renderWorkspace))
                : null,
            )
          })
          content = h(Fragment, null, workspaceCategoryGroups)
        }
      }

      return h('div', { className: 'dsh-sc-bw', role: 'tree', 'aria-label': t('browserTreeAria') },
        header,
        searchRow,
        errorRow,
        h('div', { className: 'dsh-sc-bw-content' }, content),
      )
    }

    const CSS = `
.dsh-sc-footer-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 32px;
  padding: 0 10px;
  border: none;
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-footer-trigger:hover,
.dsh-sc-footer-trigger[aria-expanded="true"] {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}
.dsh-sc-footer-trigger:not(.is-wide) {
  width: 32px;
  padding: 0;
}
.dsh-sc-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  border: none;
  border-radius: 6px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}
.dsh-sc-menu-item:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-sc-layer {
  position: fixed;
  inset: 0;
  z-index: 120;
  pointer-events: none;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
}
.dsh-sc-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: auto;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
  backdrop-filter: blur(1.5px);
}
.dsh-sc-panel {
  position: absolute;
  top: 16px;
  right: 16px;
  bottom: 16px;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: 500px;
  max-width: calc(100vw - 32px);
  overflow: hidden;
  pointer-events: auto;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 16px;
  box-shadow: 0 16px 48px color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent);
  font-family: inherit;
  font-size: 13px;
  line-height: 20px;
  outline: none;
}
.dsh-sc-header {
  display: flex;
  flex: none;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.dsh-sc-heading {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}
.dsh-sc-mark {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
}
.dsh-sc-heading-copy {
  min-width: 0;
}
.dsh-sc-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-sc-subtitle {
  margin: 2px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-sc-icon-btn {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 7px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-icon-btn:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent);
}
.dsh-sc-icon-btn.is-primary {
  color: var(--dsw-alias-brand-primary);
}
.dsh-sc-icon-btn.is-danger:hover:not(:disabled) {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
}
.dsh-sc-icon-btn:disabled,
.dsh-sc-btn:disabled,
.dsh-sc-option:disabled,
.dsh-sc-select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.dsh-sc-close {
  margin-top: -2px;
}
.dsh-sc-tabs {
  display: flex;
  flex: none;
  gap: 4px;
  padding: 8px 14px 0;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.dsh-sc-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px 10px;
  border: none;
  border-radius: 8px 8px 0 0;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-tab:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent);
}
.dsh-sc-tab[aria-selected="true"] {
  color: var(--dsw-alias-brand-primary);
}
.dsh-sc-tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  right: 10px;
  bottom: -1px;
  left: 10px;
  height: 2px;
  border-radius: 2px;
  background: var(--dsw-alias-brand-primary);
}
.dsh-sc-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  padding: 14px 16px 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.dsh-sc-hint {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: none;
  min-height: 32px;
  padding: 0 12px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.dsh-sc-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.dsh-sc-btn.is-primary {
  color: var(--dsw-alias-brand-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}
.dsh-sc-btn.is-primary:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.dsh-sc-btn.is-danger {
  color: var(--dsw-alias-state-error-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
}
.dsh-sc-btn.is-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 15%, transparent);
}
.dsh-sc-btn.is-warning {
  color: var(--dsw-alias-state-warn-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent);
}
.dsh-sc-btn.is-warning:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent);
}
.dsh-sc-btn.is-small {
  min-height: 28px;
  padding: 0 10px;
  font-size: 12px;
}
.dsh-sc-create-trigger {
  align-self: flex-start;
}
.dsh-sc-create-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  width: 100%;
}
.dsh-sc-input {
  flex: 1;
  min-width: 140px;
  height: 32px;
  padding: 0 10px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  outline: none;
}
.dsh-sc-input::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: 0.75;
}
.dsh-sc-input:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);
}
.dsh-sc-input[aria-invalid="true"] {
  border-color: var(--dsw-alias-state-error-primary);
}
.dsh-sc-form-error {
  margin: 0;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-cat-error {
  padding: 0 10px 8px;
}
.dsh-sc-inline-empty {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 14px 12px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 10px;
  text-align: center;
}
.dsh-sc-inline-empty-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
}
.dsh-sc-inline-empty-hint {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-cat {
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1));
}
.dsh-sc-cat-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 5px 6px 5px 4px;
  box-sizing: border-box;
}
.dsh-sc-cat-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
  min-height: 30px;
  padding: 2px 6px;
  border: none;
  border-radius: 7px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease;
}
.dsh-sc-cat-toggle:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-chevron {
  display: inline-flex;
  flex: none;
  color: var(--dsw-alias-label-secondary);
  transition: transform 140ms ease;
}
.dsh-sc-chevron.is-collapsed {
  transform: rotate(-90deg);
}
.dsh-sc-cat-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-count {
  flex: none;
  margin-left: 4px;
  padding: 1px 7px;
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  font-size: 11px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-sc-cat-actions {
  display: flex;
  align-items: center;
  flex: none;
  gap: 1px;
}
.dsh-sc-inline-edit {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 4px;
  min-width: 0;
}
.dsh-sc-cat-body {
  padding: 0 8px 8px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.dsh-sc-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dsh-sc-cat-body > .dsh-sc-list {
  padding-top: 8px;
}
.dsh-sc-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 6px 6px;
  border-radius: 8px;
}
.dsh-sc-row:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
}
.dsh-sc-row:focus {
  outline: none;
}
.dsh-sc-row.is-focused {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent);
  transition: background-color 160ms ease;
}
.dsh-sc-row-icon {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-row-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.dsh-sc-row-title {
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 500;
  line-height: 19px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-row-sub {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-ellipsis {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-tag {
  display: inline-block;
  flex: none;
  padding: 0 5px;
  border-radius: 4px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  font-size: 10px;
  line-height: 15px;
}
.dsh-sc-tag.is-running {
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
}
.dsh-sc-select {
  flex: none;
  max-width: 156px;
  min-width: 0;
  height: 28px;
  padding: 0 6px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-bg-base);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
.dsh-sc-select:hover:not(:disabled) {
  border-color: var(--dsw-alias-brand-primary);
}
.dsh-sc-uncat {
  padding: 8px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 12px;
}
.dsh-sc-uncat-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 6px 2px;
}
.dsh-sc-uncat-title {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
}
.dsh-sc-empty-line {
  margin: 0;
  padding: 8px 6px 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-picker {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.dsh-sc-picker-label {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 600;
}
.dsh-sc-workspace-select {
  flex: 1;
  max-width: none;
  height: 32px;
  font-size: 13px;
}
.dsh-sc-workspace-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 7px 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 75%, transparent);
}
.dsh-sc-workspace-path {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent);
  border-radius: 10px;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-banner-icon {
  display: inline-flex;
  flex: none;
  margin-top: 1px;
  color: var(--dsw-alias-state-error-primary);
}
.dsh-sc-banner-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.dsh-sc-banner-copy strong {
  font-weight: 600;
}
.dsh-sc-banner-actions {
  flex: none;
}
.dsh-sc-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  gap: 10px;
  min-height: 38px;
  padding: 8px 16px;
  box-sizing: border-box;
  border-top: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.dsh-sc-status.is-saved {
  color: var(--dsw-alias-state-success-primary);
}
.dsh-sc-status.is-error {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-sc-status.is-warning {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-sc-empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 36px 16px;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}
.dsh-sc-empty-icon {
  display: inline-grid;
  place-items: center;
  width: 42px;
  height: 42px;
  margin-bottom: 2px;
  border-radius: 12px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-empty.is-error .dsh-sc-empty-icon {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
}
.dsh-sc-empty-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.dsh-sc-empty-hint {
  max-width: 340px;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-empty-detail {
  max-width: 340px;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  word-break: break-word;
}
.dsh-sc-empty-action {
  margin-top: 4px;
}
.dsh-sc-spinner {
  display: inline-block;
  flex: none;
  width: 14px;
  height: 14px;
  box-sizing: border-box;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: dsh-sc-spin 800ms linear infinite;
}
.dsh-sc-empty-icon .dsh-sc-spinner {
  width: 20px;
  height: 20px;
}
@keyframes dsh-sc-spin {
  to { transform: rotate(360deg); }
}
.dsh-sc-confirm-layer {
  position: fixed;
  inset: 0;
  z-index: 140;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  pointer-events: auto;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
}
.dsh-sc-confirm-backdrop {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, transparent);
  backdrop-filter: blur(2px);
}
.dsh-sc-confirm {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(440px, 100%);
  max-height: calc(100dvh - 32px);
  padding: 20px;
  box-sizing: border-box;
  overflow-y: auto;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 16px;
  box-shadow: 0 18px 54px color-mix(in srgb, var(--dsw-alias-label-primary) 24%, transparent);
  font-family: inherit;
  font-size: 13px;
  line-height: 20px;
  outline: none;
}
.dsh-sc-confirm-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
}
.dsh-sc-confirm-desc {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-sc-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dsh-sc-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 11px 12px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, background-color 120ms ease;
}
.dsh-sc-option:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
}
.dsh-sc-option.is-selected {
  border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent);
}
.dsh-sc-option.is-selected.is-danger {
  border-color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
}
.dsh-sc-option.is-selected.is-warning {
  border-color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent);
}
.dsh-sc-radio {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 15px;
  height: 15px;
  margin-top: 2px;
  box-sizing: border-box;
  border: 1.5px solid var(--dsw-alias-border-l2);
  border-radius: 50%;
}
.dsh-sc-option.is-selected .dsh-sc-radio {
  border-color: var(--dsw-alias-brand-primary);
}
.dsh-sc-option.is-selected.is-danger .dsh-sc-radio {
  border-color: var(--dsw-alias-state-error-primary);
}
.dsh-sc-option.is-selected.is-warning .dsh-sc-radio {
  border-color: var(--dsw-alias-state-warn-primary);
}
.dsh-sc-option.is-selected .dsh-sc-radio::after {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dsw-alias-brand-primary);
}
.dsh-sc-option.is-selected.is-danger .dsh-sc-radio::after {
  background: var(--dsw-alias-state-error-primary);
}
.dsh-sc-option.is-selected.is-warning .dsh-sc-radio::after {
  background: var(--dsw-alias-state-warn-primary);
}
.dsh-sc-option-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.dsh-sc-option-copy strong {
  font-size: 13px;
  font-weight: 600;
  line-height: 19px;
}
.dsh-sc-option-copy span {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-option-copy .dsh-sc-option-warn {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-sc-option-copy .dsh-sc-option-note {
  color: var(--dsw-alias-label-secondary);
}
.dsh-sc-confirm-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-confirm-error {
  margin: 0;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent);
  border-radius: 8px;
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  font-size: 12px;
  line-height: 18px;
  word-break: break-word;
}
.dsh-sc-confirm-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
}
.dsh-sc-footer-trigger:focus-visible,
.dsh-sc-menu-item:focus-visible,
.dsh-sc-icon-btn:focus-visible,
.dsh-sc-btn:focus-visible,
.dsh-sc-tab:focus-visible,
.dsh-sc-cat-toggle:focus-visible,
.dsh-sc-option:focus-visible,
.dsh-sc-select:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
@media (max-width: 560px) {
  .dsh-sc-panel {
    top: 8px;
    right: 8px;
    bottom: 8px;
    left: 8px;
    width: auto;
    max-width: none;
    border-radius: 14px;
  }
  .dsh-sc-body {
    padding: 12px;
  }
  .dsh-sc-row {
    flex-wrap: wrap;
  }
  .dsh-sc-row-copy {
    flex-basis: calc(100% - 36px);
  }
  .dsh-sc-row .dsh-sc-select {
    flex: 1 1 100%;
    max-width: none;
    width: 100%;
    margin-left: 32px;
  }
  .dsh-sc-confirm {
    padding: 16px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-sc-chevron,
  .dsh-sc-footer-trigger,
  .dsh-sc-icon-btn,
  .dsh-sc-btn,
  .dsh-sc-tab,
  .dsh-sc-cat-toggle,
  .dsh-sc-option {
    transition: none;
  }
  .dsh-sc-spinner {
    animation-duration: 2400ms;
  }
}

/* Categorized workspace/session browser in the native sidebar region. */
.dsh-sc-bw {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  padding: 2px 6px 12px;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  line-height: 20px;
}
.dsh-sc-bw-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 2px 4px 6px;
}
.dsh-sc-bw-heading {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-sc-bw-modules {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px;
  margin: 0 2px 6px;
  padding: 2px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-module-tabs-overlay {
  position: fixed;
  z-index: 70;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px;
  height: 34px;
  margin: 0;
  padding: 3px;
  box-sizing: border-box;
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 78%, transparent);
  backdrop-filter: blur(10px);
  pointer-events: auto;
  font-family: inherit;
  font-size: 13px;
  line-height: 20px;
}
html.dsh-sc-module-tabs-active [data-dsh-sc-tabs-anchor] {
  padding-top: 40px !important;
  box-sizing: border-box !important;
}
.dsh-sc-bw-module {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-bw-module:hover {
  color: var(--dsw-alias-label-primary);
}
.dsh-sc-bw-module[aria-selected="true"] {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
  font-weight: 600;
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l1);
}
.dsh-sc-bw-head-actions {
  display: flex;
  align-items: center;
  flex: none;
  gap: 2px;
}
.dsh-sc-bw-iconbtn {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-bw-iconbtn:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent);
}
.dsh-sc-bw-iconbtn:disabled {
  opacity: 0.55;
  cursor: default;
}
.dsh-sc-bw-search {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  margin: 2px 2px 6px;
  padding: 0 4px 0 8px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base);
}
.dsh-sc-bw-search:focus-within {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
}
.dsh-sc-bw-search-icon {
  display: inline-flex;
  flex: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-sc-bw-search-input {
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 0;
  border: none;
  outline: none;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-bw-search-input::placeholder {
  color: var(--dsw-alias-label-secondary);
  opacity: 0.8;
}
.dsh-sc-bw-search-clear {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 5px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
}
.dsh-sc-bw-search-clear:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-sc-bw-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.dsh-sc-bw-wscat {
  min-width: 0;
  margin-top: 4px;
}
.dsh-sc-bw-wscat:first-child {
  margin-top: 0;
}
.dsh-sc-bw-wscat-head {
  display: flex;
  align-items: center;
  gap: 2px;
  min-height: 26px;
}
.dsh-sc-bw-wscat-head > .dsh-sc-bw-iconbtn {
  opacity: 0;
  transition: opacity 120ms ease, background-color 120ms ease, color 120ms ease;
}
.dsh-sc-bw-wscat-head:hover > .dsh-sc-bw-iconbtn,
.dsh-sc-bw-wscat-head:focus-within > .dsh-sc-bw-iconbtn {
  opacity: 0.8;
}
.dsh-sc-bw-wscat-toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 0 4px;
  border: none;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-bw-wscat-toggle:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-bw-cat-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-bw-count {
  flex: none;
  margin-left: 2px;
  padding: 0 5px;
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  font-size: 10px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
}
.dsh-sc-bw-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 12px;
  height: 12px;
  color: var(--dsw-alias-label-secondary);
  transition: transform 140ms ease;
}
.dsh-sc-bw-chevron.is-collapsed {
  transform: rotate(-90deg);
}
.dsh-sc-bw-wscat-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 1px 0 2px;
}
.dsh-sc-bw-ws {
  min-width: 0;
  margin-top: 1px;
}
.dsh-sc-bw-ws-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 30px;
  padding: 3px 4px 3px 3px;
  box-sizing: border-box;
  border-radius: 7px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  outline: none;
  user-select: none;
}
.dsh-sc-bw-ws-row:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-bw-folder {
  display: inline-flex;
  align-items: center;
  flex: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-sc-bw-ws-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.dsh-sc-bw-row-actions {
  display: none;
  align-items: center;
  flex: none;
  gap: 0;
}
.dsh-sc-bw-ws-row:hover .dsh-sc-bw-row-actions,
.dsh-sc-bw-ws-row:focus-within .dsh-sc-bw-row-actions,
.dsh-sc-bw-session:hover .dsh-sc-bw-row-actions,
.dsh-sc-bw-session:focus-within .dsh-sc-bw-row-actions,
.dsh-sc-bw-session.is-archived .dsh-sc-bw-row-actions {
  display: flex;
}
.dsh-sc-bw-ws-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0 0 3px;
}
.dsh-sc-bw-scat {
  min-width: 0;
  margin-left: 8px;
}
.dsh-sc-bw-scat-toggle {
  display: flex;
  align-items: center;
  gap: 3px;
  width: 100%;
  min-height: 24px;
  padding: 2px 6px 2px 2px;
  box-sizing: border-box;
  border: none;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-bw-scat-toggle:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-bw-scat-icon {
  display: inline-flex;
  align-items: center;
  flex: none;
  color: var(--dsw-alias-label-secondary);
}
.dsh-sc-bw-scat-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-bw-scat-body,
.dsh-sc-bw-uncat-list {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.dsh-sc-bw-uncat-label {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 8px;
  padding: 4px 6px 2px 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.dsh-sc-bw-uncat-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.dsh-sc-bw-session {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 28px;
  margin-left: 8px;
  padding: 4px 4px 4px 8px;
  box-sizing: border-box;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  outline: none;
  user-select: none;
}
.dsh-sc-bw-session:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-bw-session.is-selected {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  font-weight: 500;
}
.dsh-sc-bw-session.is-archived {
  opacity: 0.68;
  cursor: default;
}
.dsh-sc-bw-session.is-archived:hover {
  opacity: 0.85;
}
.dsh-sc-bw-session.is-blank {
  color: var(--dsw-alias-label-primary);
}
.dsh-sc-bw-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: transparent;
}
.dsh-sc-bw-dot.is-running {
  background: var(--dsw-alias-brand-primary);
}
.dsh-sc-bw-s-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-sc-bw-meta {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  line-height: 16px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dsh-sc-bw-pin {
  flex: none;
  padding: 0 4px;
  border-radius: 4px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  font-size: 10px;
  line-height: 15px;
  white-space: nowrap;
  font-weight: 400;
}
.dsh-sc-bw-session:hover .dsh-sc-bw-meta,
.dsh-sc-bw-session:hover .dsh-sc-bw-pin,
.dsh-sc-bw-session:focus-within .dsh-sc-bw-meta,
.dsh-sc-bw-session:focus-within .dsh-sc-bw-pin,
.dsh-sc-bw-session.is-archived .dsh-sc-bw-meta {
  display: none;
}
.dsh-sc-bw-empty {
  margin: 0;
  padding: 4px 6px 5px 34px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-bw-state {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 14px 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-sc-bw-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 22px 10px;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}
.dsh-sc-bw-empty-icon {
  display: inline-grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-sc-bw-empty-title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
}
.dsh-sc-bw-empty-hint {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-sc-bw-error {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 3px 2px 6px;
  padding: 7px 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  font-size: 11px;
  line-height: 16px;
}
.dsh-sc-bw-error-icon {
  display: inline-flex;
  flex: none;
  margin-top: 1px;
  color: var(--dsw-alias-state-error-primary);
}
.dsh-sc-bw-error-text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.dsh-sc-bw-error-close {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 18px;
  height: 18px;
  padding: 0;
  border: none;
  border-radius: 4px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
}
.dsh-sc-bw-error-close:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-sc-bw-error-retry {
  flex: none;
  padding: 2px 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 6px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}
.dsh-sc-bw-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 0 4px;
}
.dsh-sc-bw-rail-btn {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsh-sc-bw-rail-btn:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
}
.dsh-sc-bw-rail-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.dsh-sc-bw-ws-row:focus-visible,
.dsh-sc-bw-session:focus-visible,
.dsh-sc-bw-module:focus-visible,
.dsh-sc-bw-iconbtn:focus-visible,
.dsh-sc-bw-wscat-toggle:focus-visible,
.dsh-sc-bw-scat-toggle:focus-visible,
.dsh-sc-bw-search-clear:focus-visible,
.dsh-sc-bw-rail-btn:focus-visible,
.dsh-sc-bw-error-close:focus-visible,
.dsh-sc-bw-error-retry:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dsh-sc-bw-iconbtn:focus-visible,
.dsh-sc-bw-search-clear:focus-visible,
.dsh-sc-bw-rail-btn:focus-visible,
.dsh-sc-bw-error-close:focus-visible,
.dsh-sc-bw-error-retry:focus-visible {
  outline-offset: 1px;
}
@media (hover: none) {
  .dsh-sc-bw-row-actions {
    display: flex;
  }
  .dsh-sc-bw-session .dsh-sc-bw-meta,
  .dsh-sc-bw-session .dsh-sc-bw-pin {
    display: none;
  }
  .dsh-sc-bw-wscat-head > .dsh-sc-bw-iconbtn {
    opacity: 0.85;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-sc-bw-chevron,
  .dsh-sc-bw-iconbtn,
  .dsh-sc-bw-wscat-toggle,
  .dsh-sc-bw-scat-toggle,
  .dsh-sc-bw-module,
  .dsh-sc-bw-rail-btn {
    transition: none;
  }
}
`

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-session-categories: dictionaries')
      ctx.effect(() => store.mount(), 'dsh-session-categories: state')
      const t = ctx.locale.bind(NS)

      // Replace ui-workspace's default occupant only while the Categories module
      // is active. The Original module restores ui-workspace's own registration
      // into this same slot, so it keeps DSH's native browser UI unscoped.
      let nativeBrowser = null
      const deactivateCategorized = () => {
        nativeBrowser?.()
        nativeBrowser = null
      }
      const setSidebarModule = (next) => {
        const target = next === 'categories' ? 'categories' : 'workspaces'
        store.setModule(target)
        deactivateCategorized()
        if (target === 'categories') {
          nativeBrowser = ctx.slots.inject('sidebar.workspaces', () => ctx.slots.register({
            name: 'sidebar.workspaces',
            priority: -10,
            locale: NS,
            inject: () => ({
              openSession: (sessionId) => {
                const api = ctx.get('uiWorkspace')
                if (api) api.openSession(sessionId)
              },
              startSession: (workspaceId) => {
                const api = ctx.get('uiWorkspace')
                if (api) api.startSession(workspaceId)
              },
              pickDirectory: () => {
                const api = ctx.get('uiWorkspace')
                if (!api) return Promise.reject(new Error('Workspace picker is unavailable'))
                return api.pickDirectory()
              },
              createWorkspace: (input) => {
                const service = ctx.get('workspaces')
                if (!service) return Promise.reject(new Error('Workspace service is unavailable'))
                return service.create(input)
              },
            }),
          }, CategorizedWorkspaceBrowser))
        }
      }
      ctx.effect(() => deactivateCategorized, 'dsh-session-categories: categorized browser lifetime')
      setSidebarModule(store.getSnapshot().module)
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'dsh-session-categories.module-tabs',
        order: 60,
        locale: NS,
      }, (props) => {
        const t = translator(props)
        const module = useStore().module
        return h(ModuleTabsOverlay, { t, module, onSelect: setSidebarModule })
      }))

      const moveWorkspaceToCategory = (workspaceId, targetCategoryId) => {
        store.edit((next) => {
          for (const category of next.workspaceCategories) {
            category.workspaceIds = category.workspaceIds.filter(id => id !== workspaceId)
          }
          if (targetCategoryId !== null) {
            const target = next.workspaceCategories.find(category => category.id === targetCategoryId)
            if (target && !target.workspaceIds.includes(workspaceId)) target.workspaceIds.push(workspaceId)
          }
        })
      }
      const moveSessionToCategory = (workspaceId, sessionId, targetCategoryId) => {
        store.edit((next) => {
          const list = Array.isArray(next.sessionCategories[workspaceId])
            ? next.sessionCategories[workspaceId]
            : (next.sessionCategories[workspaceId] = [])
          for (const category of list) {
            category.sessionIds = category.sessionIds.filter(id => id !== sessionId)
          }
          if (targetCategoryId !== null) {
            const target = list.find(category => category.id === targetCategoryId)
            if (target && !target.sessionIds.includes(sessionId)) target.sessionIds.push(sessionId)
          }
          if (list.length === 0) delete next.sessionCategories[workspaceId]
        })
      }

      const contextMenus = ctx.get('contextMenus')
      if (contextMenus && typeof contextMenus.register === 'function') {
        const storeSource = {
          subscribe: listener => store.subscribe(listener),
          getSnapshot: () => store.getSnapshot(),
        }
        ctx.effect(() => contextMenus.register({
          id: 'dsh-session-categories.assign-workspace',
          target: 'workspace',
          order: 260,
          observe: () => {
            const service = ctx.get('workspaces')
            return service && service.list ? [service.list, storeSource] : [storeSource]
          },
          resolve: (target) => {
            const snapshot = store.getSnapshot()
            if (snapshot.phase !== 'ready') return []
            const categories = snapshot.data.workspaceCategories
            const current = categories.find(category => category.workspaceIds.includes(target.workspaceId)) || null
            if (categories.length === 0) {
              return [{
                id: 'manage',
                label: t('browserManageWorkspace'),
                separatorBefore: true,
                run: () => store.openPanel({ tab: 'workspaces' }),
              }]
            }
            const children = categories.map(category => ({
              id: `set:${category.id}`,
              label: `${current && current.id === category.id ? '✓ ' : ''}${category.name}`,
              disabled: Boolean(current && current.id === category.id),
              run: () => moveWorkspaceToCategory(target.workspaceId, category.id),
            }))
            if (current) {
              children.push({
                id: 'clear',
                label: t('browserMenuUncategorized'),
                separatorBefore: true,
                run: () => moveWorkspaceToCategory(target.workspaceId, null),
              })
            }
            children.push({
              id: 'manage',
              label: t('browserManageWorkspace'),
              separatorBefore: true,
              run: () => store.openPanel({ tab: 'workspaces' }),
            })
            return [{
              id: 'assign',
              label: t('browserMenuAssignWorkspace'),
              children,
              separatorBefore: true,
            }]
          },
        }), 'dsh-session-categories: workspace category menu')

        ctx.effect(() => contextMenus.register({
          id: 'dsh-session-categories.assign-session',
          target: 'session',
          order: 260,
          observe: () => {
            const service = ctx.get('workspaces')
            return service && service.list ? [service.list, storeSource] : [storeSource]
          },
          resolve: (target) => {
            const snapshot = store.getSnapshot()
            if (snapshot.phase !== 'ready') return []
            const service = ctx.get('workspaces')
            const workspace = service && service.list
              ? service.list.getSnapshot().items.find(item => item.sessionIds.includes(target.sessionId))
              : undefined
            if (!workspace) return []
            const categories = snapshot.data.sessionCategories[workspace.workspaceId] || []
            const current = categories.find(category => category.sessionIds.includes(target.sessionId)) || null
            const manage = {
              id: 'manage',
              label: t('browserManageSession'),
              separatorBefore: true,
              run: () => store.openPanel({
                tab: 'sessions',
                workspaceId: workspace.workspaceId,
                sessionId: target.sessionId,
              }),
            }
            if (categories.length === 0) return [manage]
            const children = categories.map(category => ({
              id: `set:${category.id}`,
              label: `${current && current.id === category.id ? '✓ ' : ''}${category.name}`,
              disabled: Boolean(current && current.id === category.id),
              run: () => moveSessionToCategory(workspace.workspaceId, target.sessionId, category.id),
            }))
            if (current) {
              children.push({
                id: 'clear',
                label: t('browserMenuUncategorized'),
                separatorBefore: true,
                run: () => moveSessionToCategory(workspace.workspaceId, target.sessionId, null),
              })
            }
            children.push(manage)
            return [{
              id: 'assign',
              label: t('browserMenuAssignSession'),
              children,
              separatorBefore: true,
            }]
          },
        }), 'dsh-session-categories: session category menu')
      }

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'dsh-session-categories.overlay',
        order: 90,
        locale: NS,
        inject: () => ({
          archiveSession: (sessionId, options) => {
            const service = ctx.get('workspaces')
            if (!service || typeof service.archiveSession !== 'function') {
              return Promise.reject(new Error('Workspace service is unavailable'))
            }
            return service.archiveSession(sessionId, options)
          },
        }),
      }, ManagerOverlay))

      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'dsh-session-categories.open',
        order: 40,
        locale: NS,
      }, FooterAction))

      ctx.slots.inject('sidebar.workspaces.session.menu.item', () => ctx.slots.register({
        name: 'sidebar.workspaces.session.menu.item',
        id: 'dsh-session-categories.menu-item',
        order: 300,
        locale: NS,
      }, SessionCategoryMenuItem))
    }

    return { inject: ['slots', 'locale'], apply }
  },
})
