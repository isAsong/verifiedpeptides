#!/bin/bash

echo "======================"
echo "开始更新网站"
echo "======================"

cd /www/wwwroot/web/verifiedpeptides || exit

echo "1. 清理旧缓存"
rm -rf .next

echo "2. 安装依赖"
npm install

echo "3. 开始构建"
npm run build

if [ $? -ne 0 ]; then
    echo "构建失败，请检查错误"
    exit 1
fi

echo "4. 重启 PM2"

echo "5. 保存PM2状态"
true

echo "======================"
echo "更新完成"
echo "======================"