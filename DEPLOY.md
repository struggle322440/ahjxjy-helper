# 部署指南

## 部署到自己的 GitHub 仓库

### 前提条件

- 已安装 [Git](https://git-scm.com/)
- 拥有 [GitHub](https://github.com) 账号

### 步骤 1：Fork 仓库（推荐）

1. 访问 https://github.com/struggle322440/ahjxjy-helper
2. 点击右上角 **Fork** 按钮
3. Fork 完成后，你会拥有自己的 `ahjxjy-helper` 仓库

### 步骤 2：克隆到本地

```bash
# 替换为你的 GitHub 用户名
git clone https://github.com/你的用户名/ahjxjy-helper.git
cd ahjxjy-helper
```

### 步骤 3：修改与推送

修改脚本后：

```bash
git add ahjxjy-helper.user.js
git commit -m "你的修改说明"
git push origin master
```

## 手动创建全新仓库

### 步骤 1：在 GitHub 上创建仓库

1. 访问 https://github.com/new
2. 仓库名称填写：`ahjxjy-helper`
3. 描述：`安徽继续教育在线自动刷课脚本`
4. 选择 **Public**（公开）
5. **不要**勾选 "Add a README file"
6. 点击 **Create repository**

### 步骤 2：推送代码

```bash
cd "你的本地目录"
git init
git add .
git commit -m "Initial commit"
git branch -M master
git remote add origin https://github.com/你的用户名/ahjxjy-helper.git
git push -u origin master
```

## 发布到 GreasyFork（可选）

将脚本发布到 GreasyFork 可让用户一键安装并自动更新：

1. 访问 https://greasyfork.org/
2. 登录/注册账号
3. 点击 **发布你编写的脚本**
4. 粘贴 `ahjxjy-helper.user.js` 完整代码
5. 填写脚本信息：
   - 名称：安徽继续教育在线刷课助手
   - 描述：自动播放 + 自动跳转 + 精美控制面板
   - 网站匹配：`https://jxjynew.ahjxjy.cn/app/jxjy-student-space-web*`
6. 发布

## 安装脚本到浏览器

### 方式 1：一键安装（推荐）

在浏览器中打开以下格式的链接，Tampermonkey 会自动弹出安装提示：

```
https://github.com/你的用户名/ahjxjy-helper/raw/master/ahjxjy-helper.user.js
```

### 方式 2：Tampermonkey 手动安装

1. 浏览器安装 [Tampermonkey](https://www.tampermonkey.net/)
2. Tampermonkey 图标 → **管理面板** → **+**（添加新脚本）
3. 粘贴 `ahjxjy-helper.user.js` 全部内容
4. **Ctrl+S** 保存

### 方式 3：GreasyFork 安装

如果已发布到 GreasyFork，用户可直接在脚本页面点击 **安装此脚本**。

## 测试脚本

1. 访问 https://jxjynew.ahjxjy.cn
2. 使用测试账号登录：
   - 账号：341204200311011658
   - 密码：011658
3. 进入课程学习页面（示例：中国文化精神 → 任意视频）
4. 右上角应出现 🎓 控制面板
5. 观察视频自动播放和进度变化

## 更新脚本

修改脚本后，推送到 GitHub：

```bash
git add ahjxjy-helper.user.js
git commit -m "更新说明（如：修复bug、添加功能）"
git push origin master
```

**注意事项：**

- 更新 `@version` 字段（脚本头部），Tampermonkey 会据此提示用户升级
- 在 `CHANGELOG.md` 中记录更新内容
- 如果发布到 GreasyFork，需要在 GreasyFork 同步更新