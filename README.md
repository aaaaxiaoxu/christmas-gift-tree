# 圣诞树礼物

一个静态的圣诞树礼物页面，保留了原项目的 Three.js 粒子树和飘雪，不需要摄像头。点击拆礼物后可以听到一段临时的合成旋律，并查看照片和信件。

## 本地预览

```sh
python3 -m http.server 8000
```

访问 `http://localhost:8000/`。项目不需要构建，Three.js 和图标均已放在 `vendor/`，运行时无需从 CDN 加载。

## 更换内容

- 称呼、祝福和信件在 `index.html` 中。
- 把照片放在 `images/`，并在 `images/manifest.json` 中按顺序列出文件名；也可以为照片填写说明：

```json
[
  "photo-01.jpg",
  { "file": "photo-02.jpg", "caption": "一起度过的冬天" }
]
```

浏览器支持的 JPEG、PNG 和 WebP 更适合网页使用。为了在手机上加载得更快，建议先缩小照片尺寸。音乐目前由浏览器合成，后续可以换成有使用权限的音频。

## 隐私

GitHub Pages 是公开网站：**任何能访问页面或资源地址的人都可能获取照片和信件**。仓库默认忽略 `images/` 中的照片，是为了降低误提交风险，并不构成网站访问控制。上传个人照片前，请确认是否接受公开发布；如需限制访问，应改用提供服务端访问控制的托管方式。

## 致谢

基于 [Timo8848/gesture-Christmas_tree-3d_with_photo](https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo) 修改，原项目采用 MIT 许可证，版权声明保留在 `LICENSE`。Three.js 和 Lucide 的许可证分别保留在各自的 `vendor/` 目录中。
