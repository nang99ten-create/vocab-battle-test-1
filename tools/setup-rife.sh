#!/bin/bash
# Cài RIFE (rife-ncnn-vulkan) để sinh khung hình trung gian. Chạy được cả khi máy không có GPU
# (dùng Vulkan phần mềm llvmpipe, chậm hơn nhưng đủ cho sprite nhỏ).
#   bash tools/setup-rife.sh            -> cài vào tools/.rife/
set -e
cd "$(dirname "$0")"
DIR=.rife; mkdir -p $DIR; cd $DIR
if [ ! -x rife/rife-ncnn-vulkan ]; then
  curl -sL -o rife.zip https://github.com/nihui/rife-ncnn-vulkan/releases/download/20221029/rife-ncnn-vulkan-20221029-ubuntu.zip
  unzip -q -o rife.zip && rm rife.zip && rm -rf rife && mv rife-ncnn-vulkan-20221029-ubuntu rife
  chmod +x rife/rife-ncnn-vulkan
fi
# Chỉ cần khi không có GPU thật:
if ! command -v vulkaninfo >/dev/null 2>&1 && [ "$(id -u)" = 0 ]; then
  apt-get update -q && apt-get install -y -q libvulkan1 mesa-vulkan-drivers vulkan-tools
fi
pip install --quiet numpy opencv-python-headless pillow
echo "OK: $(pwd)/rife/rife-ncnn-vulkan"
