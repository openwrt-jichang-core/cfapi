#!/bin/bash

# 设置GitHub仓库的脚本
echo "Setting up GitHub repository cfapi..."

# 添加所有文件
git add .

# 提交所有更改
git commit -m "Initial commit of cfapi project"

# 创建新的GitHub仓库 (如果还没有的话)
# 注意: 这一步需要在有权限访问GitHub的地方运行

echo "Repository setup complete. Please run:"
echo "git push -u origin main"