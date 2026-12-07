export type ProductPreviewKind = "vibepick" | "podspal"

export interface ProductItem {
  id: string
  name: string
  description: string
  descriptionEn: string
  ctaLabel: string
  ctaLabelEn: string
  href: string
  installLabel?: string
  installLabelEn?: string
  installHref?: string
  preview: ProductPreviewKind
  icon: string
  cover: string
  coverAlt: string
  coverAltEn: string
}

export const products: ProductItem[] = [
  {
    id: "vibepick",
    name: "VibePick",
    description:
      "面向 AI 编程的 Chrome 网页元素拾取器。点选或框选任意页面元素，一键复制结构化 AI Prompt（含选择器、React/Vue 组件路径与匹配数）、Markdown、UI 规格及完整元素长截图，全部本地运行。",
    descriptionEn:
      "A Chrome element picker built for AI coding. Click or box-select any element on a page to copy structured AI prompts (with selectors, React/Vue component paths, and match counts), Markdown, UI specs, and full-element screenshots—all running locally.",
    ctaLabel: "访问 VibePick 官网",
    ctaLabelEn: "Visit VibePick Website",
    href: "https://vibepick.site",
    installLabel: "安装 Chrome 扩展",
    installLabelEn: "Install Chrome Extension",
    installHref:
      "https://chromewebstore.google.com/detail/vibepick/mpmcegkpfikecjooglbbgdiobenfnkcg?hl=en",
    preview: "vibepick",
    icon: "/icons/vibepick.png",
    cover: "/covers/vibepick-cover.webp",
    coverAlt: "VibePick 网页元素拾取与结构化 AI 上下文演示封面",
    coverAltEn: "VibePick element picker and structured AI context preview cover",
  },
  {
    id: "podspal",
    name: "PodsPal",
    description:
      "面向 Windows 10/11 的开源免驱动液态玻璃蓝牙耳机伴侣。支持 AirPods、Beats、Sony 等全品牌耳机，开盖即弹实时电量卡片，内置防邻座串扰、24h 充电盒电量记忆、托盘一键配对与中英双语切换。",
    descriptionEn:
      "An open-source, driver-free liquid-glass Bluetooth earbuds companion for Windows 10/11. Works with AirPods, Beats, Sony, and more—featuring instant lid-open battery popups, anti-crosstalk filtering, 24h case battery memory, one-click tray pairing, and bilingual UI.",
    ctaLabel: "访问 PodsPal 官网",
    ctaLabelEn: "Visit PodsPal Website",
    href: "https://podspal.emptyset.site/",
    installLabel: "下载 Windows 最新版",
    installLabelEn: "Download for Windows",
    installHref:
      "https://github.com/Achilles822/podspal/releases/latest/download/PodsPal-Portable-x64.exe",
    preview: "podspal",
    icon: "/icons/podspal.png",
    cover: "/covers/podspal-cover.webp",
    coverAlt: "PodsPal Windows 液态玻璃蓝牙耳机电量弹窗与设备管理演示封面",
    coverAltEn: "PodsPal Windows liquid-glass Bluetooth earbuds battery popup and device manager cover",
  },
]
