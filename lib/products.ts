export type ProductPreviewKind = "vibepick" | "podspal" | "resetdial" | "morpho"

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
  {
    id: "resetdial",
    name: "ResetDial",
    description:
      "面向 macOS 与 Windows 的开源液态玻璃 AI 额度表盘。常驻菜单栏与系统托盘，实时追踪 Antigravity、Cursor（个人/企业席位）、OpenAI Codex 与 Claude Code 的 5h 窗口、7 天周池与官方突发全员重置，凭据绝不出本机。",
    descriptionEn:
      "An open-source Liquid Glass AI quota & reset dial for macOS & Windows. Lives in your menu bar or system tray to track 5h windows, 7d weekly caps, Cursor Pro/Enterprise seats, and official global resets for Antigravity, Cursor, Codex, and Claude—with zero credential upload.",
    ctaLabel: "访问 ResetDial 官网",
    ctaLabelEn: "Visit ResetDial Website",
    href: "https://resetdial.emptyset.site/",
    installLabel: "下载 macOS / Windows 版",
    installLabelEn: "Download for macOS / Windows",
    installHref: "https://github.com/Achilles822/resetdial/releases/latest",
    preview: "resetdial",
    icon: "/icons/resetdial.png",
    cover: "/covers/resetdial-cover.png",
    coverAlt: "ResetDial 跨平台液态玻璃 AI 额度表盘、重置月历与账单监控演示封面",
    coverAltEn: "ResetDial cross-platform Liquid Glass AI quota dial, reset calendar, and billing monitor cover",
  },
  {
    id: "morpho",
    name: "Morpho",
    description:
      "蝶映 · Draw your life. 画廊级油画棒零基础教程库与 AI 照片转教程工坊。精选多幅治愈油画棒典藏教程，支持交互九宫格起型线稿与三品牌色号映射；上传生活照片即可生成专属油画棒参考图、线稿与四步跟画指南。",
    descriptionEn:
      "Morpho · Draw your life. A gallery-grade curated oil pastel tutorial library and AI photo-to-tutorial studio. Explore step-by-step interactive lineart grids and real pastel pigment matching, or upload your own photo to generate a custom 4-step painting guide.",
    ctaLabel: "访问 Morpho 官网",
    ctaLabelEn: "Visit Morpho Website",
    href: "https://morpho.emptyset.site/zh",
    installLabel: "进入 AI 创作工坊",
    installLabelEn: "Open AI Studio",
    installHref: "https://morpho.emptyset.site/zh/studio",
    preview: "morpho",
    icon: "/icons/morpho.svg",
    cover: "/covers/morpho-cover.jpg",
    coverAlt: "Morpho 蝶映油画棒精选画作卡片与粉彩创作素材封面",
    coverAltEn: "Morpho curated oil pastel artwork postcards and pastel sticks cover",
  },
]
