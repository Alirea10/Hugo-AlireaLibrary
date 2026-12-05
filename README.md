# AlireaLibrary · 大图书馆

AlireaLibrary 是 Alirea 的《明日方舟》同人档案站，主要收录自制干员、组织设定和机制笔记。干员档案按组织归类，包含角色资料、技能设计和背景故事。

网站使用 Hugo Extended 和 Relearn 主题构建，档案以 Markdown 编写。

## 内容目录

- `content/档案` 存放干员档案和组织介绍。
- `content/信息` 存放档案模板和编写说明。
- `content/Beta` 存放预览内容和排版示例。

## 本地预览

克隆仓库后，Windows 用户可以运行 `启动本地预览.cmd`。也可以安装 Hugo Extended 0.147.9，再在仓库根目录用以下命令启动预览。

```sh
git config --local core.quotePath false
hugo server
```

默认预览地址是 `http://localhost:1313/`。Git 配置用于让 Hugo 读取中文档案路径的提交历史。

