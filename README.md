# 壳作 · Case Studio

在手机或电脑上设计一只 iPhone 手机壳。可以选透明或彩色壳底，把照片填进爱心、星形和拍立得相框，也可以叠加贴纸、文字和手绘笔迹。点画布上方的「3D」，可在只读预览中旋转壳体、切换装机或空壳，查看镜头开孔、指环和支架。点「2D」返回当前作品继续编辑。

[打开在线设计器](https://works.sugarv.mom/case-studio/) · [下载离线网页版和 GLB 模型](https://github.com/SugarVei/case-studio/releases/latest)

## 款式与导出

19 款模板覆盖 20 张参考照片。历史模型包按原图编号 01–20 排列，第 13 和 14 号分别是同款竖纹透明壳的装机和空壳状态。编辑器提供 iPhone 17、17 Pro、17 Pro Max、17e、Air、18 Pro 和 18 Pro Max。iPhone 18 Pro 和 Pro Max 的屏幕分别为 6.3 和 6.9 英寸，机身可选勃艮第红、冰川蓝、银色和黑色。[配色与产品展示参考](https://works.sugarv.mom/iphone-18-pro-design-system/)

2D 编辑和上壳效果图显示机身、壳边与镜头反光。3D 预览通过棚灯和环境反射区分金属、玻璃及不同壳面质感，GLB 导出保留材质参数，模型单位为米。

机身宽、高、厚、实体按键中心和后摄圆形部件采用 [Apple 官方机械工程图](https://developer.apple.com/accessories/dimensional-drawings/)。相机控制采用独立按键和壳体贯穿开口。圆角、部分摄像头凸台外轮廓和保护壳结构是预览近似值。外壳生产需核对公差、按键操作和光学避让。[Apple 外壳设计指南](https://developer.apple.com/accessories/Accessory-Design-Guidelines.pdf#page=30)

早期草稿使用示意机型名。打开时，17 Plus 对应 Air，18 Plus 对应 18 Pro Max，18 数字版对应 17，作品图层继续使用原来的画布坐标。

设计可导出为透明图案 PNG、上壳效果图、可编辑 JSON 草稿或带贴图的 GLB 模型。照片和草稿保存在当前浏览器。要换设备，请导出 JSON 后在另一端导入。

[查看全部款式大图](docs/case-models.jpg)

![19 款手机壳的 20 个模型视图](docs/case-models.jpg)

## 本地使用

下载仓库后，用浏览器打开根目录的 `index.html` 即可使用。修改 `src/` 下的页面、样式、绘图逻辑或模型后，在仓库根目录执行以下命令重新生成单文件版本。

```sh
python src/build.py
```

若要让同一 Wi-Fi 下的手机试用，在电脑启动本地服务。

```sh
python src/serve.py 8437
```

电脑打开 `http://127.0.0.1:8437/`，手机使用电脑的局域网 IP 和相同端口。

## 源码

- `src/engine.js` 负责画布、图层、笔刷、撤销和镜头裁切。
- `src/devices.js` 保存官方机型尺寸、按键和摄像头几何参数。
- `src/model3d.js` 和 `src/accessories3d.js` 负责壳体、镜头、配件、三维查看及 GLB 导出。
- `src/post-*.js` 包含模板、可编辑图层和原图编号映射。
- `src/library.js` 负责草稿箱、画布内的三维与兼容预览，以及文件导入导出。
- `src/vendor-3d.js` 内嵌 Three.js 及相关组件，文件头保留第三方许可声明。

编辑工具的设计灵感来自[「壳画」](https://bzsjhbw.xyz/projects/caseplay/)。
