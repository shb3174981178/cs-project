#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
项目启动脚本
"""

import os
import sys
import subprocess
import time
import threading

def start_backend():
    """启动后端服务"""
    print("🚀 正在启动后端服务...")
    backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
    os.chdir(backend_dir)
    
    try:
        # 启动后端服务
        subprocess.run([
            sys.executable, 
            "-c", 
            "import os, sys; sys.path.insert(0, os.path.dirname('.')); from app import create_app; app = create_app(); app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)"
        ], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ 后端服务启动失败: {e}")
    except KeyboardInterrupt:
        print("\n🛑 后端服务已停止")

def start_frontend():
    """启动前端服务"""
    print("🌐 正在启动前端服务...")
    frontend_dir = os.path.join(os.path.dirname(__file__), 'frontend')
    os.chdir(frontend_dir)
    
    try:
        # 启动前端服务
        subprocess.run([
            "npm", "run", "start-no-browser"
        ], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ 前端服务启动失败: {e}")
    except KeyboardInterrupt:
        print("\n🛑 前端服务已停止")

def main():
    """主函数"""
    print("🏠 智能租房推荐系统启动器")
    print("=" * 50)
    
    # 检查目录结构
    if not os.path.exists('backend'):
        print("❌ 找不到backend目录")
        return
    
    if not os.path.exists('frontend'):
        print("❌ 找不到frontend目录")
        return
    
    print("✅ 目录结构检查通过")
    print()
    
    # 启动后端服务（后台）
    backend_thread = threading.Thread(target=start_backend, daemon=True)
    backend_thread.start()
    
    # 等待后端启动
    print("⏳ 等待后端服务启动...")
    time.sleep(5)
    
    # 启动前端服务
    start_frontend()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n👋 再见！")
    except Exception as e:
        print(f"❌ 启动失败: {e}")
        input("按回车键退出...")
