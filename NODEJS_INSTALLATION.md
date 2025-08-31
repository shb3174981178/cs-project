# Node.js 安装指导

## 为什么需要安装 Node.js？

本项目的前端使用 React + TypeScript 开发，需要 Node.js 运行环境来：
- 安装前端依赖包
- 启动开发服务器
- 构建生产版本

## 安装步骤

### Windows 用户

1. **下载 Node.js**
   - 访问官网：https://nodejs.org/
   - 下载 LTS (长期支持) 版本
   - 选择 Windows Installer (.msi) 64位版本

2. **安装 Node.js**
   - 双击下载的 .msi 文件
   - 按照安装向导完成安装
   - 确保勾选 "Add to PATH" 选项

3. **验证安装**
   - 打开新的命令提示符或 PowerShell
   - 运行以下命令：
   ```bash
   node --version
   npm --version
   ```

### macOS 用户

1. **使用 Homebrew 安装（推荐）**
   ```bash
   brew install node
   ```

2. **或下载官方安装包**
   - 访问 https://nodejs.org/
   - 下载 macOS 安装包

### Linux 用户

1. **Ubuntu/Debian**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **CentOS/RHEL**
   ```bash
   curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
   sudo yum install -y nodejs
   ```

## 安装完成后

1. **重启终端/命令提示符**
2. **验证安装**：
   ```bash
   node --version  # 应显示版本号，如 v18.17.0
   npm --version   # 应显示版本号，如 9.6.7
   ```

## 常见问题

### Q: 安装后命令无法识别
A: 重启终端或重启电脑，确保环境变量生效

### Q: 版本过低
A: 下载最新 LTS 版本重新安装

### Q: 权限问题
A: 在 Linux/macOS 上使用 sudo，在 Windows 上以管理员身份运行

## 下一步

安装完成后，您就可以：
1. 运行 `start_project.bat` 启动完整系统
2. 或分别启动前后端服务

## 技术支持

如果遇到安装问题，请：
1. 检查系统要求
2. 查看官方文档：https://nodejs.org/
3. 搜索相关错误信息
