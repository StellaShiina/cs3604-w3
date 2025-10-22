## 主题切换功能实现指南

本文档详细记录了在淘贝应用中实现亮暗模式切换功能的全过程，旨在为其他开发者提供清晰的查阅和参考。

### 1. 需求定义

首先，我们在 `requirement_new.md` 文件中明确了主题切换的需求，主要包括：

- **功能**：提供“亮色”、“暗色”、“跟随系统”三种主题选项。
- **默认设置**：默认为“跟随系统”。
- **持久化**：用户的偏好设置将通过 `localStorage` 进行持久化存储。
- **样式**：确保在暗色模式下，字体等前景元素为亮色，以保证可读性。

### 2. 接口设计

根据需求，我们在 `.artifacts/ui_interface.yml` 文件中定义了一个新的前端UI接口 `UI-ThemeSwitcher`，其核心设计如下：

```yaml
- type: Frontend
  id: UI-ThemeSwitcher
  description: 一个用于切换亮色、暗色和系统默认主题的组件。
  properties: []
  state:
    - currentTheme # 'light', 'dark', or 'system'
  dependencies:
    - none
  acceptanceCriteria:
    - 组件应提供切换“亮色”、“暗色”、“跟随系统”三个选项。
    - 默认选项为“跟随系统”。
    - 切换主题后，应用的主题应立即生效（例如，通过切换CSS变量或类）。
    - 用户的选择应被持久化存储到 localStorage 中。
    - 再次访问时，应加载用户上次存储的主题偏好。
    - 在暗色模式下，应确保字体颜色为亮色，以保证可读性。
```

### 3. 组件实现

我们创建了 `frontend/src/components/ThemeSwitcher.tsx` 组件，用于处理主题切换的逻辑。该组件的核心功能包括：

- **状态管理**：使用 `useState` 来管理当前主题，并从 `localStorage` 初始化。
- **副作用处理**：通过 `useEffect` 来监听主题变化，并动态更新 `<html>` 标签的 `data-theme` 属性，同时将用户的选择存入 `localStorage`。

### 4. 应用集成与样式优化

为确保主题切换功能在整个应用中生效，我们进行了以下集成与样式优化：

1.  **组件集成**：将 `ThemeSwitcher` 组件添加至 `frontend/src/App.tsx`，使其在全局范围内可用。
2.  **CSS变量定义**：在 `frontend/src/App.css` 中，我们定义了 `--background-color` 和 `--text-color` 两个CSS变量，并为亮色和暗色主题提供了不同的颜色值。
3.  **样式优化**：
    - 修复了 `<h1>淘贝</h1>` 在亮色模式下对比度过低的问题。
    - 美化了 `ThemeSwitcher` 的样式，并将其固定在页面的右上角，以提供更好的用户体验。

通过以上步骤，我们成功地在应用中实现了功能完善且体验良好的主题切换功能。

### 5. Prompt

To Builder Gemini 2.5Pro

```json
{"content":"`\\root\\cs3604-w3\\requirement_new.md` 参照这个需求文档的格式,现在我想给前端UI加一个功能,就是亮暗模式切换.可以切换亮/暗/系统三种选项,默认系统.并且持久化储存user上次的偏好到本地localstorage.需要注意的是切换为暗模式要记得注意调整字体颜色,不要出现暗色模式还是黑色字体.你现在只需要往这个文档新增我上述的需求,不需要编辑其他代码.","multiMedia":[],"parsedQuery":[{"filePath":"\\root\\cs3604-w3\\requirement_new.md","relatePath":"requirement_new.md","name":"requirement_new.md","type":"file","title":"/root/cs3604-w3/requirement_new.md"},"参照这个需求文档的格式,现在我想给前端UI加一个功能,就是亮暗模式切换.可以切换亮/暗/系统三种选项,默认系统.并且持久化储存user上次的偏好到本地localstorage.需要注意的是切换为暗模式要记得注意调整字体颜色,不要出现暗色模式还是黑色字体.你现在只需要往这个文档新增我上述的需求,不需要编辑其他代码."]}
```

To Designer Gemini 2.5Pro

```json
{"content":"`\\root\\cs3604-w3\\requirement_new.md` 新增需求,开始任务,这次你只能修改 `\\root\\cs3604-w3\\.artifacts\\ui_interface.yml` .","multiMedia":[],"parsedQuery":[{"filePath":"\\root\\cs3604-w3\\requirement_new.md","relatePath":"requirement_new.md","name":"requirement_new.md","type":"file","title":"/root/cs3604-w3/requirement_new.md"},"新增需求,开始任务,这次你只能修改",{"filePath":"\\root\\cs3604-w3\\.artifacts\\ui_interface.yml","relatePath":".artifacts\\ui_interface.yml","name":"ui_interface.yml","type":"file","title":"/root/cs3604-w3/.artifacts/ui_interface.yml"},"."]}
```

To Developer Gemini 2.5Pro

```json
{"content":"`\\root\\cs3604-w3\\.artifacts\\ui_interface.yml` 现在直接实现新增接口 `\\root\\cs3604-w3\\requirement_new.md` 需求,不需要进行测试.","multiMedia":[],"parsedQuery":[{"filePath":"\\root\\cs3604-w3\\.artifacts\\ui_interface.yml","relatePath":".artifacts\\ui_interface.yml","name":"ui_interface.yml","type":"file","title":"/root/cs3604-w3/.artifacts/ui_interface.yml"},"现在直接实现新增接口",{"filePath":"\\root\\cs3604-w3\\requirement_new.md","relatePath":"requirement_new.md","name":"requirement_new.md","type":"file","title":"/root/cs3604-w3/requirement_new.md"},"需求,不需要进行测试. "]}
```

To Developer Gemini 2.5Pro

```json
{"content":"优化一下<h1>淘贝</h1>这个在亮色模式时白色字体,对比度很差.然后就是切换模式的按钮样式优化一下,放在右上角合适的位置.","multiMedia":[],"parsedQuery":["优化一下<h1>淘贝</h1>这个在亮色模式时白色字体,对比度很差.然后就是切换模式的按钮样式优化一下,放在右上角合适的位置."]}
```