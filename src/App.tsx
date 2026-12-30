import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Building2,
  CircuitBoard,
  Github,
  Globe2,
  Landmark,
  Leaf,
  Link2,
  Mail,
  Megaphone,
  Music2,
  Network,
  Sparkles,
  Store,
  Trophy
} from "lucide-react";
import {
  assetClasses,
  cases,
  collaboration,
  researchItems,
  roleGroups,
  skillGroups,
  stats,
  timeline,
  type Copy,
  type Lang,
  ventures
} from "./data";

gsap.registerPlugin(ScrollTrigger);

const mobileMotionQuery = "(max-width: 980px), (pointer: coarse)";
const isMobileMotionDevice = () =>
  typeof window !== "undefined" && window.matchMedia(mobileMotionQuery).matches;

type StyleVars = CSSProperties & Record<`--${string}`, string | number>;

const inkDropPaths = {
  rest: "M -39 0 C -39 -25 -18 -42 8 -42 C 35 -42 53 -23 53 2 C 53 28 31 43 3 42 C -25 41 -39 25 -39 0 Z",
  breathTall: "M -35 -2 C -36 -28 -17 -45 7 -46 C 33 -46 50 -25 49 1 C 48 29 29 45 3 45 C -23 45 -36 24 -35 -2 Z",
  breathWide: "M -44 1 C -44 -21 -20 -37 9 -37 C 38 -37 58 -20 58 1 C 58 24 34 38 4 38 C -27 38 -44 23 -44 1 Z",
  straightLead: "M -48 -1 C -45 -22 -21 -34 6 -33 C 41 -32 68 -16 67 0 C 66 18 37 29 3 29 C -30 29 -51 18 -48 -1 Z",
  straightLong: "M -66 0 C -62 -19 -34 -28 -3 -28 C 43 -28 87 -13 86 1 C 85 18 43 25 -4 25 C -40 25 -68 17 -66 0 Z",
  straightRecover: "M -51 1 C -50 -21 -24 -34 4 -34 C 38 -34 66 -18 65 0 C 64 20 36 32 3 32 C -29 32 -52 20 -51 1 Z",
  compress: "M -31 0 C -31 -24 -14 -40 8 -40 C 34 -40 47 -22 46 2 C 45 28 27 40 2 40 C -22 40 -31 25 -31 0 Z",
  bendClockwise: "M -43 -4 C -34 -27 -8 -38 19 -30 C 49 -21 61 -1 50 14 C 37 32 7 38 -18 30 C -39 23 -50 12 -43 -4 Z",
  bendClockwiseLong: "M -52 -8 C -40 -29 -4 -34 26 -25 C 62 -14 75 7 56 20 C 34 35 -5 34 -31 22 C -51 12 -58 2 -52 -8 Z",
  bendClockwiseHook: "M -33 -18 C -16 -42 21 -38 34 -14 C 45 7 33 36 12 41 C -10 46 -33 32 -40 12 C -46 -4 -43 -11 -33 -18 Z",
  bendCounter: "M -43 4 C -49 -18 -30 -35 -2 -37 C 30 -39 58 -25 59 -6 C 60 13 37 31 7 33 C -21 35 -38 24 -43 4 Z",
  bendCounterLong: "M -54 5 C -56 -17 -29 -34 7 -33 C 48 -32 76 -15 72 2 C 67 20 32 30 -5 28 C -36 27 -52 17 -54 5 Z",
  bendCounterHook: "M -34 16 C -50 -4 -37 -31 -12 -39 C 13 -47 43 -34 50 -10 C 56 12 37 33 14 37 C -8 41 -24 31 -34 16 Z"
};

const navItems: Array<{ id: string; label: Copy }> = [
  { id: "signals", label: { cn: "价值", en: "Value", ja: "価値" } },
  { id: "assets", label: { cn: "资产", en: "Assets", ja: "資産" } },
  { id: "cases", label: { cn: "案例", en: "Cases", ja: "事例" } },
  { id: "capital", label: { cn: "项目", en: "Projects", ja: "プロジェクト" } },
  { id: "trust", label: { cn: "履历", en: "Career", ja: "経歴" } },
  { id: "starepoch", label: { cn: "ATLAS CHRONICLE", en: "ATLAS CHRONICLE", ja: "ATLAS CHRONICLE" } }
];

const languageHtml: Record<Lang, string> = {
  cn: "zh-CN",
  en: "en",
  ja: "ja"
};

const languageOptions: Array<{ code: Lang; label: string }> = [
  { code: "cn", label: "中文" },
  { code: "en", label: "EN" },
  { code: "ja", label: "日本語" }
];

const caseIcons = [Trophy, Building2, Store, Sparkles, Network, Leaf, Megaphone, Landmark, CircuitBoard, Boxes, Music2];

type CountSpec = {
  prefix: string;
  suffix: string;
  from: number;
  to: number;
  decimals: number;
};

function parseCountSpec(value: string): CountSpec | null {
  const match = value.match(/^([^0-9-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return null;

  const rawNumber = match[2]?.replace(/,/g, "") ?? "";
  const to = Number(rawNumber);
  if (!Number.isFinite(to)) return null;

  return {
    prefix: match[1] ?? "",
    suffix: match[3] ?? "",
    from: 0,
    to,
    decimals: rawNumber.includes(".") ? rawNumber.split(".")[1]?.length ?? 0 : 0
  };
}

function AnimatedNumber({ value }: { value: string }) {
  const spec = parseCountSpec(value);
  const numberRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!spec || !numberRef.current) {
      if (numberRef.current) numberRef.current.textContent = value;
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const format = (next: number) => {
      const fixed = spec.decimals ? next.toFixed(spec.decimals) : Math.round(next).toLocaleString("en-US");
      return `${spec.prefix}${fixed}${spec.suffix}`;
    };

    if (prefersReducedMotion || isMobileMotionDevice()) {
      numberRef.current.textContent = format(spec.to);
      return;
    }

    const element = numberRef.current;
    const counter = { value: spec.from };
    element.textContent = format(spec.from);

    const tween = gsap.to(counter, {
      value: spec.to,
      duration: 1.25,
      ease: "power3.out",
      paused: true,
      onUpdate: () => {
        element.textContent = format(counter.value);
      },
      scrollTrigger: {
        trigger: element,
        start: "top 88%",
        once: true,
        onEnter: () => tween.play(0)
      }
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [spec?.decimals, spec?.prefix, spec?.suffix, spec?.to, value]);

  return <span ref={numberRef}>{spec ? `${spec.prefix}${spec.from}${spec.suffix}` : value}</span>;
}

const pageCopy = {
  cn: {
    heroLabel: "ATLAS CHRONICLE · Vein Notes · ASTRAL NOTES",
    heroTitle: "价值，不只是经历，\n而是可量化的资产。",
    heroText: "我把20年品牌、市场、产业、渠道、公益、内容、AI与项目投资经验，编码成一条可展示、可验证、可增长、可合作转化的个人价值链。",
    manifesto: "每个数据、项目、IP和Agent都是一个资产切片：不是静态简历，而是持续生长的数字生命体。",
    primaryCta: "查看价值链",
    secondaryCta: "进入数字专辑",
    signalsTitle: "先看信号：\n这些数字构成我的核心价值密度。",
    signalsText: "所有核心成绩都以Asset Block编码。它们不是零散经历，而是品牌资产、产业资产、渠道资产、数据资产、资本资产和AI资产的共同证明。",
    assetsTitle: "个人价值链，\n由八类资产组成。",
    casesTitle: "真实项目组合：\n职能背后，是可复用成果。",
    casesText: "这里不把单个回收点、单个活动孤立出来，而是按品牌、城市循环、公益传播、数字产品、渠道资本和个人IP归类。每一项都对应可沉淀资产。",
    capitalTitle: "项目投资，\n也是渠道和商业判断。",
    trustTitle: "履历、社会身份与研究工作，\n构成信任底座。",
    researchTitle: "政策、论文与公共议题，\n让产业经验进入公共价值。",
    skillsTitle: "工具栈不是点缀，\n而是系统执行力。",
    starText: "这里汇集数字分身网站、个人公众号、AI音乐、Agent经验、知识库、自动化工作流和社媒渠道。它让个人价值不是被动陈列，而是持续发布、连接和增长。",
    closeTitle: "合作的不是一个职位，\n而是一套价值系统。",
    closeText: "我适合参与品牌增长、个人IP打造、城市循环体系、再生资源平台、ESG数据表达、新媒体矩阵和AI Agent落地。",
    scrollCue: "滚动启动个人价值链",
    caseSummaryAria: "项目数据摘要",
    caseSummary: "项目证据块覆盖品牌、城市循环、公益IP、数字产品、渠道资本与个人IP。",
    roleLabel: "角色",
    signalLabel: "数据",
    assetLabel: "沉淀资产",
    sourceLabel: "公开报道",
    moreCases: "以上为代表性案例，更多品牌、城市循环、数字产品、渠道与个人IP项目正在持续沉淀。",
    morePortfolio: "以上为部分项目投资与项目经历，更多项目可在合作沟通中按行业和目标进一步展开。",
    starName: "ATLAS CHRONICLE，",
    starAria: "ATLAS CHRONICLE 数字IP视觉资产",
    starLineA: "是个人IP与",
    starLineB: "数字资产入口。",
    starPills: [
      "ATLAS CHRONICLE",
      "数字分身",
      "14张专辑",
      "287首歌曲",
      "全社交媒体覆盖",
      "公众号",
      "视频号",
      "小红书",
      "抖音",
      "微博",
      "Facebook",
      "X",
      "Gemini",
      "Codex",
      "OpenClaw",
      "Hermes"
    ],
    wechatAlt: "Andy D 微信二维码",
    wechatTitle: "个人微信",
    wechatText: "扫码连接 Andy D",
    starepochAlt: "Vein Notes 公众号二维码",
    starepochTitle: "Vein Notes",
    starepochText: "微信公众号 · 循环经济与产业观察",
    albumCta: "昀赫音乐 · 数字专辑",
    notionCta: "RRRS / Notion"
    ,
    identityTitle: "品牌、循环经济、AI Agent 与数字资产",
    identityHash: "哈希: 0xADB-GENESIS-STAREPOCH-1984-2026"
  },
  en: {
    heroLabel: "ATLAS CHRONICLE · Vein Notes · ASTRAL NOTES",
    heroTitle: "Value is not a resume.\nIt is a measurable asset system.",
    heroText: "I encode 20 years of brand, market, industry, channel, public welfare, content, AI and venture experience into a personal value chain that can be displayed, verified, scaled and converted into collaboration.",
    manifesto: "Every metric, project, IP and agent is an asset slice: not a static resume, but a living digital organism.",
    primaryCta: "View Value Chain",
    secondaryCta: "Explore Digital Albums",
    signalsTitle: "First, the signals:\nnumbers that form my value density.",
    signalsText: "Core achievements are encoded as Asset Blocks. They are not scattered experiences, but proof of brand, industry, channel, data, capital and AI assets.",
    assetsTitle: "The personal value chain,\nstructured into eight asset classes.",
    casesTitle: "Project portfolio:\nreusable outcomes behind functions.",
    casesText: "Instead of isolating one station or event, the work is grouped by brand, urban circular systems, public communication, digital products, channel capital and personal IP. Each item maps to an asset.",
    capitalTitle: "Project investments,\nas channel and judgment assets.",
    trustTitle: "Career, social roles and research\nform the trust layer.",
    researchTitle: "Policy, publications and public issues\nturn practice into public value.",
    skillsTitle: "The tool stack is not decoration.\nIt is execution capability.",
    starText: "It brings together the avatar site, official account, AI music, agent practice, knowledge base, automation workflows and social channels. Personal value is not passively displayed; it is published, connected and grown.",
    closeTitle: "Collaboration is not with a title,\nbut with a value system.",
    closeText: "I am suited for brand growth, personal IP building, urban circular systems, recycling platforms, ESG data storytelling, social media matrices and AI agent implementation.",
    scrollCue: "Scroll to activate the value chain",
    caseSummaryAria: "Case signal summary",
    caseSummary: "Proof blocks across brand, circular systems, public IP, digital products, channel capital and personal IP.",
    roleLabel: "Role",
    signalLabel: "Signal",
    assetLabel: "Asset",
    sourceLabel: "Public record",
    moreCases: "The above are representative cases. More brand, circular economy, digital product, channel and personal IP projects are continuously archived.",
    morePortfolio: "These are selected project investment and operating experiences. More can be expanded by industry and collaboration objective.",
    starName: "ATLAS CHRONICLE,",
    starAria: "ATLAS CHRONICLE digital IP visual asset",
    starLineA: "the front door to",
    starLineB: "personal digital assets.",
    starPills: [
      "ATLAS CHRONICLE",
      "Digital Avatar",
      "14 Albums",
      "287 Songs",
      "Full Social Coverage",
      "WeChat OA",
      "Channels",
      "Xiaohongshu",
      "Douyin",
      "Weibo",
      "Facebook",
      "X",
      "Gemini",
      "Codex",
      "OpenClaw",
      "Hermes"
    ],
    wechatAlt: "Andy D WeChat QR code",
    wechatTitle: "Personal WeChat",
    wechatText: "Scan to connect with Andy D",
    starepochAlt: "Vein Notes WeChat official account QR code",
    starepochTitle: "Vein Notes",
    starepochText: "WeChat official account · Circular economy and industry insights",
    albumCta: "YUN H · Albums",
    notionCta: "RRRS / Notion"
    ,
    identityTitle: "Brand, Circular Economy, AI Agents and Digital Assets",
    identityHash: "Hash: 0xADB-GENESIS-STAREPOCH-1984-2026"
  },
  ja: {
    heroLabel: "ATLAS CHRONICLE · Vein Notes · ASTRAL NOTES",
    heroTitle: "価値は履歴ではない。\n測定可能な資産システムである。",
    heroText: "20年にわたるブランド、マーケティング、産業、チャネル、公益、コンテンツ、AI、プロジェクト投資の経験を、表示・検証・成長・協業転換できる個人価値チェーンとして编码しています。",
    manifesto: "すべてのデータ、プロジェクト、IP、Agentは資産の断片です。静的な履歴書ではなく、成長し続けるデジタル生命体です。",
    primaryCta: "価値チェーンを見る",
    secondaryCta: "デジタルアルバムへ",
    signalsTitle: "まずシグナルを見る：\n価値密度を構成する数字。",
    signalsText: "主要な成果はすべてAsset Blockとして编码されています。散在する経験ではなく、ブランド、産業、チャネル、データ、資本、AI資産の証拠です。",
    assetsTitle: "個人価値チェーンは、\n八つの資産クラスで構成される。",
    casesTitle: "実プロジェクト群：\n職能の背後に、再利用可能な成果がある。",
    casesText: "単一の回収点やイベントだけを切り出さず、ブランド、都市循環、公益传播、デジタルプロダクト、チャネル資本、個人IPで分類しています。すべてが蓄積可能な資産に対応します。",
    capitalTitle: "プロジェクト投資は、\nチャネルと商業判断の資産でもある。",
    trustTitle: "経歴、社会的役割、研究活動が\n信頼の基盤を構成する。",
    researchTitle: "政策、論文、公共課題が\n産業経験を公共価値へ変える。",
    skillsTitle: "ツールスタックは飾りではない。\n実行システムである。",
    starText: "ここにはデジタル分身サイト、公式アカウント、AI音楽、Agent経験、ナレッジベース、自動化ワークフロー、SNSチャネルが統合されています。個人価値は受け身の展示ではなく、継続的に発信・接続・成長します。",
    closeTitle: "協業対象は肩書きではなく、\n一つの価値システムである。",
    closeText: "ブランド成長、個人IP構築、都市循環体系、再生資源平台、ESGデータ表現、新媒体マトリクス、AI Agent実装に適しています。",
    scrollCue: "スクロールで価値チェーンを起動",
    caseSummaryAria: "プロジェクトデータ概要",
    caseSummary: "証拠ブロックはブランド、都市循環、公益IP、デジタルプロダクト、チャネル資本、個人IPをカバーします。",
    roleLabel: "役割",
    signalLabel: "データ",
    assetLabel: "蓄積資産",
    sourceLabel: "公開報道",
    moreCases: "以上は代表的なケースです。さらに多くのブランド、都市循環、デジタルプロダクト、チャネル、個人IPプロジェクトが継続的に蓄積されています。",
    morePortfolio: "以上は一部のプロジェクト投資・運営経験です。より多くの案件は業界と協業目的に応じて展開できます。",
    starName: "ATLAS CHRONICLE、",
    starAria: "ATLAS CHRONICLE デジタルIP視覚資産",
    starLineA: "個人IPと",
    starLineB: "デジタル資産の入口。",
    starPills: [
      "ATLAS CHRONICLE",
      "Digital Avatar",
      "14 Albums",
      "287 Songs",
      "Full SNS Coverage",
      "WeChat OA",
      "動画号",
      "小紅書",
      "Douyin",
      "Weibo",
      "Facebook",
      "X",
      "Gemini",
      "Codex",
      "OpenClaw",
      "Hermes"
    ],
    wechatAlt: "Andy D WeChat QRコード",
    wechatTitle: "個人WeChat",
    wechatText: "スキャンしてAndy Dとつながる",
    starepochAlt: "Vein Notes WeChat公式アカウントQRコード",
    starepochTitle: "Vein Notes",
    starepochText: "WeChat公式アカウント · 循環経済と産業動向",
    albumCta: "YUN H · デジタルアルバム",
    notionCta: "RRRS / Notion"
    ,
    identityTitle: "ブランド、循環経済、AI Agent、デジタル資産",
    identityHash: "Hash: 0xADB-GENESIS-STAREPOCH-1984-2026"
  }
} satisfies Record<Lang, Record<string, string | string[]>>;


type PublicPlatform = { id: string; label: Copy; src: string; href?: string };
const socialPlatforms: PublicPlatform[] = [ {id:"Today Headlines",label:{cn:"今日头条",en:"Toutiao",ja:"今日頭条"},src:"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Crect%20width%3D%2248%22%20height%3D%2248%22%20rx%3D%229%22%20fill%3D%22%23E63231%22%2F%3E%3Cg%20fill%3D%22%23fff%22%20font-family%3D%22sans-serif%22%20font-size%3D%2218%22%20font-weight%3D%22800%22%20text-anchor%3D%22middle%22%3E%3Ctext%20x%3D%2224%22%20y%3D%2220%22%3E%E4%BB%8A%E6%97%A5%3C%2Ftext%3E%3Ctext%20x%3D%2224%22%20y%3D%2239%22%3E%E5%A4%B4%E6%9D%A1%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fsvg%3E"}, {id:"Vein Notes",label:{cn:"微信公众号",en:"WeChat Official",ja:"WeChat公式"},src:"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Cg%20fill%3D%22%2308B85E%22%3E%3Cpath%20d%3D%22M5%2020C5%2010%2014%205%2024%205c9%200%2016%205%2018%2012-2-1-5-1-7-1-11%200-19%207-19%2016l-5%204%201-7C8%2027%205%2024%205%2020Z%22%2F%3E%3Cpath%20d%3D%22M21%2031c0-7%206-13%2014-13s13%205%2013%2012c0%205-3%209-7%2011l1%205-6-3c-8%201-15-4-15-12Z%22%2F%3E%3C%2Fg%3E%3Cg%20fill%3D%22%23fff%22%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2216%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2229%22%20cy%3D%2216%22%20r%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2231%22%20cy%3D%2228%22%20r%3D%222%22%2F%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2228%22%20r%3D%222%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E",href:"https://andy.stargaze.asia/vein-notes-qr.png"},
  {
    "id": "REDnote",
    "label": {
      "cn": "小红书",
      "en": "REDnote",
      "ja": "小紅書"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20fill%3D%22%23FF2442%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M22.405%209.879c.002.016.01.02.07.019h.725a.797.797%200%200%200%20.78-.972.794.794%200%200%200-.884-.618.795.795%200%200%200-.692.794c0%20.101-.002.666.001.777zm-11.509%204.808c-.203.001-1.353.004-1.685.003a2.528%202.528%200%200%201-.766-.126.025.025%200%200%200-.03.014L7.7%2016.127a.025.025%200%200%200%20.01.032c.111.06.336.124.495.124.66.01%201.32.002%201.981%200%20.01%200%20.02-.006.023-.015l.712-1.545a.025.025%200%200%200-.024-.036zM.477%209.91c-.071%200-.076.002-.076.01a.834.834%200%200%200-.01.08c-.027.397-.038.495-.234%203.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681%201.523.787%201.74.008.015.011.02.017.02.008%200%20.033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029%200-.033-.03-.034zm7.203%203.757a1.427%201.427%200%200%201-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443%200%200%200-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153%201.964.233%202.946.05.4.186%201.085.487%201.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126%200%200%201-.116-.178l1.178-2.625a.025.025%200%200%200-.023-.035l-1.318-.003a.148.148%200%200%201-.135-.21l.876-1.954a.025.025%200%200%200-.023-.035h-1.56c-.01%200-.02.006-.024.015l-.926%202.068c-.085.169-.314.634-.399.938a.534.534%200%200%200-.02.191.46.46%200%200%200%20.23.378.981.981%200%200%200%20.46.119h.59c.041%200-.688%201.482-.834%201.972a.53.53%200%200%200-.023.172.465.465%200%200%200%20.23.398c.15.092.342.12.475.12l1.66-.001c.01%200%20.02-.006.023-.015l.575-1.28a.025.025%200%200%200-.024-.035zm-6.93-4.937H3.1a.032.032%200%200%200-.034.033c0%201.048-.01%202.795-.01%206.829%200%20.288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465%201.064.555%201.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33%200-4.66-.007-6.991a.032.032%200%200%200-.032-.032zm11.784%206.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08%200%20.075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064%200-.075-.006-.075.073v1.445c0%20.083-.006.077.08.077h.854c.075%200%20.07-.004.07.07v4.624c0%20.095.008.084-.085.084-.37%200-1.11-.002-1.304%200-.048.001-.06.03-.06.03l-.697%201.519s-.014.025-.008.036c.006.01.013.008.058.008%201.748.003%203.495.002%205.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0%20.013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303%200-.072-.006-.071.07-.07l.733-.003c.041%200%20.081.002.12.015.093.025.16.107.165.204.006.431.002%201.153.001%201.153zm2.67.244a1.953%201.953%200%200%200-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823%201.823%200%200%200-.153-.53%201.533%201.533%200%200%200-.677-.71%202.167%202.167%200%200%200-1-.258c-.153-.003-.567%200-.72%200-.07%200-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016%200-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0%20.09-.004.082.082.082h.913c.082%200%20.072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068%200-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082%200%20.076-.006.076.079v3.225c0%20.088-.007.081.082.081h1.43c.09%200%20.082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098%200%20.191.02.28.061a.46.46%200%200%201%20.274.407c.008.395.003.79.003%201.185%200%20.259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57%201.303a.045.045%200%200%200%20.04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03%202.03%200%200%200%20.408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38%200%20.078-.029-.641-.724-.998z%22%2F%3E%3C%2Fsvg%3E",
    "href": "https://xhslink.com/o/7Zh3CUKMkoe"
  },
  {
    "id": "Douyin",
    "label": {
      "cn": "抖音",
      "en": "Douyin",
      "ja": "Douyin"
    },
    "src": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%3E%3Cpath%20fill%3D%22%23151917%22%20d%3D%22M15.3%203c.35%202.7%202%204.4%204.7%204.7v3.2a8.2%208.2%200%200%201-4.6-1.45v6.2a5.45%205.45%200%201%201-5.45-5.45c.3%200%20.57.02.85.07v3.25a2.3%202.3%200%201%200%201.38%202.1V3z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "WeChat Channels",
    "label": {
      "cn": "视频号",
      "en": "WeChat Channels",
      "ja": "動画号"
    },
    "src": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23E78A24%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%209c-2.6-3.4-7-3.5-8.5-.7C.9%2013%207%2017%2012%2015c5%202%2011.1-2%208.5-6.7C19%205.5%2014.6%205.6%2012%209Z%22%2F%3E%3Cpath%20d%3D%22M9%2010.6%2012%209l3%201.6M9%2013.4l3%201.6%203-1.6%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E",
    "href": "https://music.stargaze.asia/yunh-wechat-channels.jpeg"
  },
  {
    "id": "Weibo",
    "label": {
      "cn": "微博",
      "en": "Weibo",
      "ja": "微博"
    },
    "src": "data:image/svg+xml,%3Csvg%20fill%3D%22%23DF2029%22%20role%3D%22img%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3ESina%20Weibo%3C%2Ftitle%3E%3Cpath%20d%3D%22M10.098%2020.323c-3.977.391-7.414-1.406-7.672-4.02-.259-2.609%202.759-5.047%206.74-5.441%203.979-.394%207.413%201.404%207.671%204.018.259%202.6-2.759%205.049-6.737%205.439l-.002.004zM9.05%2017.219c-.384.616-1.208.884-1.829.602-.612-.279-.793-.991-.406-1.593.379-.595%201.176-.861%201.793-.601.622.263.82.972.442%201.592zm1.27-1.627c-.141.237-.449.353-.689.253-.236-.09-.313-.361-.177-.586.138-.227.436-.346.672-.24.239.09.315.36.18.601l.014-.028zm.176-2.719c-1.893-.493-4.033.45-4.857%202.118-.836%201.704-.026%203.591%201.886%204.21%201.983.64%204.318-.341%205.132-2.179.8-1.793-.201-3.642-2.161-4.149zm7.563-1.224c-.346-.105-.57-.18-.405-.615.375-.977.42-1.804%200-2.404-.781-1.112-2.915-1.053-5.364-.03%200%200-.766.331-.571-.271.376-1.217.315-2.224-.27-2.809-1.338-1.337-4.869.045-7.888%203.08C1.309%2010.87%200%2013.273%200%2015.348c0%203.981%205.099%206.395%2010.086%206.395%206.536%200%2010.888-3.801%2010.888-6.82%200-1.822-1.547-2.854-2.915-3.284v.01zm1.908-5.092c-.766-.856-1.908-1.187-2.96-.962-.436.09-.706.511-.616.932.09.42.511.691.932.602.511-.105%201.067.044%201.442.465.376.421.466.977.316%201.473-.136.406.089.856.51.992.405.119.857-.105.992-.512.33-1.021.12-2.178-.646-3.035l.03.045zm2.418-2.195c-1.576-1.757-3.905-2.419-6.054-1.968-.496.104-.812.587-.706%201.081.104.496.586.813%201.082.707%201.532-.331%203.185.15%204.296%201.383%201.112%201.246%201.429%202.943.947%204.416-.165.48.106%201.007.586%201.157.479.165.991-.104%201.157-.586.675-2.088.241-4.478-1.338-6.235l.03.045z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Bilibili",
    "label": {
      "cn": "哔哩哔哩",
      "en": "Bilibili",
      "ja": "Bilibili"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20fill%3D%22%2300A1D6%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M17.813%204.653h.854c1.51.054%202.769.578%203.773%201.574%201.004.995%201.524%202.249%201.56%203.76v7.36c-.036%201.51-.556%202.769-1.56%203.773s-2.262%201.524-3.773%201.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036%2018.858%200%2017.347v-7.36c.036-1.511.556-2.765%201.56-3.76%201.004-.996%202.262-1.52%203.773-1.574h.774l-1.174-1.12a1.234%201.234%200%200%201-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347%200%20.653.124.92.373L9.653%204.44c.071.071.134.142.187.213h4.267a.836.836%200%200%201%20.16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347%200%20.662.151.929.4.267.249.391.551.391.907%200%20.355-.124.657-.373.906zM5.333%207.24c-.746.018-1.373.276-1.88.773-.506.498-.769%201.13-.786%201.894v7.52c.017.764.28%201.395.786%201.893.507.498%201.134.756%201.88.773h13.334c.746-.017%201.373-.275%201.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8%2011.107c.373%200%20.684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8%200c.373%200%20.684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "YouTube",
    "label": {
      "cn": "YouTube",
      "en": "YouTube",
      "ja": "YouTube"
    },
    "src": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23ff0033%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%222.5%22%20y%3D%225.5%22%20width%3D%2219%22%20height%3D%2213%22%20rx%3D%223.5%22%2F%3E%3Cpath%20d%3D%22m10%209%205%203-5%203z%22%20fill%3D%22%23ff0033%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Instagram",
    "label": {
      "cn": "Instagram",
      "en": "Instagram",
      "ja": "Instagram"
    },
    "src": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23C13584%22%20stroke-width%3D%221.65%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%2218%22%20height%3D%2218%22%20rx%3D%225%22%2F%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22%2F%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%227%22%20r%3D%221%22%20fill%3D%22%23C13584%22%20stroke%3D%22none%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E"
  },
  {
    "id": "TikTok",
    "label": {
      "cn": "TikTok",
      "en": "TikTok",
      "ja": "TikTok"
    },
    "src": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%3E%3Cpath%20fill%3D%22%23191919%22%20d%3D%22M15.3%203c.35%202.7%202%204.4%204.7%204.7v3.2a8.2%208.2%200%200%201-4.6-1.45v6.2a5.45%205.45%200%201%201-5.45-5.45c.3%200%20.57.02.85.07v3.25a2.3%202.3%200%201%200%201.38%202.1V3z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Facebook",
    "label": {
      "cn": "Facebook",
      "en": "Facebook",
      "ja": "Facebook"
    },
    "src": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%3E%3Cpath%20fill%3D%22%231877F2%22%20d%3D%22M13.7%2021v-8h2.65l.4-3.1H13.7v-2c0-.9.25-1.5%201.55-1.5h1.65V3.6a20%2020%200%200%200-2.4-.14c-2.4%200-4.05%201.47-4.05%204.16V9.9H7.8V13h2.65v8z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "X",
    "label": {
      "cn": "X",
      "en": "X",
      "ja": "X"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20fill%3D%22%23171717%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14.234%2010.162%2022.977%200h-2.072l-7.591%208.824L7.251%200H.258l9.168%2013.343L.258%2024H2.33l8.016-9.318L16.749%2024h6.993zm-2.837%203.299-.929-1.329L3.076%201.56h3.182l5.965%208.532.929%201.329%207.754%2011.09h-3.182z%22%2F%3E%3C%2Fsvg%3E"
  }
];
const musicPlatforms: PublicPlatform[] = [
  {
    "id": "Qishui Music",
    "label": {
      "cn": "汽水音乐",
      "en": "Qishui Music",
      "ja": "Qishui Music"
    },
    "src": "https://music.stargaze.asia/platform-qishui.webp"
  },
  {
    "id": "QQ Music",
    "label": {
      "cn": "QQ 音乐",
      "en": "QQ Music",
      "ja": "QQ Music"
    },
    "src": "https://music.stargaze.asia/platform-qqmusic.webp"
  },
  {
    "id": "NetEase Cloud Music",
    "label": {
      "cn": "网易云音乐",
      "en": "NetEase Cloud Music",
      "ja": "NetEase Cloud Music"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-neteasecloudmusic%22%20fill%3D%22%23e60026%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M13.046%209.388a3.919%203.919%200%200%200-.66.19c-.809.312-1.447.991-1.666%201.775a2.269%202.269%200%200%200-.074.81c.048.546.333%201.05.764%201.35a1.483%201.483%200%200%200%202.01-.286c.406-.531.355-1.183.24-1.636-.098-.387-.22-.816-.345-1.249a64.76%2064.76%200%200%201-.269-.954zm-.82%2010.07c-3.984%200-7.224-3.24-7.224-7.223%200-.98.226-3.02%201.884-4.822A7.188%207.188%200%200%201%209.502%205.6a.792.792%200%201%201%20.587%201.472%205.619%205.619%200%200%200-2.795%202.462%205.538%205.538%200%200%200-.707%202.7%205.645%205.645%200%200%200%205.638%205.638c1.844%200%203.627-.953%204.542-2.428%201.042-1.68.772-3.931-.627-5.238a3.299%203.299%200%200%200-1.437-.777c.172.589.334%201.18.494%201.772.284%201.12.1%202.181-.519%202.989-.39.51-.956.888-1.592%201.064a3.038%203.038%200%200%201-2.58-.44%203.45%203.45%200%200%201-1.44-2.514c-.04-.467.002-.93.128-1.376.35-1.256%201.356-2.339%202.622-2.826a5.5%205.5%200%200%201%20.823-.246l-.134-.505c-.37-1.371.25-2.579%201.547-3.007.329-.109.68-.145%201.025-.105.792.09%201.476.592%201.709%201.023.258.507-.096%201.153-.706%201.153a.788.788%200%200%201-.54-.213c-.088-.08-.163-.174-.259-.247a.825.825%200%200%200-.632-.166.807.807%200%200%200-.634.551c-.056.191-.031.406.02.595.07.256.159.597.217.82%201.11.098%202.162.54%202.97%201.296%201.974%201.844%202.35%204.886.892%207.233-1.197%201.93-3.509%203.177-5.889%203.177zM0%2012c0%206.627%205.373%2012%2012%2012s12-5.373%2012-12S18.627%200%2012%200%200%205.373%200%2012Z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Kugou Music",
    "label": {
      "cn": "酷狗音乐",
      "en": "Kugou Music",
      "ja": "Kugou Music"
    },
    "src": "https://music.stargaze.asia/platform-kugou.webp"
  },
  {
    "id": "Kuwo Music",
    "label": {
      "cn": "酷我音乐",
      "en": "Kuwo Music",
      "ja": "Kuwo Music"
    },
    "src": "https://www.kuwo.cn/favicon.ico"
  },
  {
    "id": "Ximalaya",
    "label": {
      "cn": "喜马拉雅",
      "en": "Ximalaya",
      "ja": "Ximalaya"
    },
    "src": "https://music.stargaze.asia/platform-ximalaya.webp"
  },
  {
    "id": "Apple Music",
    "label": {
      "cn": "Apple Music",
      "en": "Apple Music",
      "ja": "Apple Music"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-applemusic%22%20fill%3D%22%23ff4e63%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M23.994%206.124a9.23%209.23%200%2000-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022%205.022%200%2000-1.877-.726%2010.496%2010.496%200%2000-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3%201.452-2.865%202.78-.192.448-.292.925-.363%201.408-.056.392-.088.785-.1%201.18%200%20.032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154%201.624.497%202.373.65%201.42%201.738%202.353%203.234%202.801.42.127.856.187%201.293.228.555.053%201.11.06%201.667.06h11.03a12.5%2012.5%200%20001.57-.1c.822-.106%201.596-.35%202.295-.81a5.046%205.046%200%20001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8%200-7.595-.003-11.393zm-6.423%203.99v5.712c0%20.417-.058.827-.244%201.206-.29.59-.76.962-1.388%201.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88%201.88%200%20011.038-2.022c.323-.16.67-.25%201.018-.324.378-.082.758-.153%201.134-.24.274-.063.457-.23.51-.516a.904.904%200%2000.02-.193c0-1.815%200-3.63-.002-5.443a.725.725%200%2000-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042%200%20.086%200%20.13-.002%202.602%200%205.204-.003%207.805%200%20.42-.047.836-.215%201.227-.278.64-.77%201.04-1.434%201.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685%201.154-2.075.357-.15.73-.232%201.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96%200-5.922.002-8.882%200-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15%201.466-.296%202.2-.444l2.27-.46c.67-.134%201.34-.27%202.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002%201.91.002%203.822%200%205.732z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Spotify",
    "label": {
      "cn": "Spotify",
      "en": "Spotify",
      "ja": "Spotify"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-spotify%22%20fill%3D%22%231ed760%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M12%200C5.4%200%200%205.4%200%2012s5.4%2012%2012%2012%2012-5.4%2012-12S18.66%200%2012%200zm5.521%2017.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9%204.56-1.021%208.52-.6%2011.64%201.32.42.18.479.659.301%201.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6%209.9%2015%2010.561%2018.72%2012.84c.361.181.54.78.241%201.2zm.12-3.36C15.24%208.4%208.82%208.16%205.16%209.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381%204.26-1.26%2011.28-1.02%2015.721%201.621.539.3.719%201.02.419%201.56-.299.421-1.02.599-1.559.3z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "YouTube Music",
    "label": {
      "cn": "YouTube Music",
      "en": "YouTube Music",
      "ja": "YouTube Music"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-youtubemusic%22%20fill%3D%22%23ff3040%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M12%200C5.376%200%200%205.376%200%2012s5.376%2012%2012%2012%2012-5.376%2012-12S18.624%200%2012%200zm0%2019.104c-3.924%200-7.104-3.18-7.104-7.104S8.076%204.896%2012%204.896s7.104%203.18%207.104%207.104-3.18%207.104-7.104%207.104zm0-13.332c-3.432%200-6.228%202.796-6.228%206.228S8.568%2018.228%2012%2018.228s6.228-2.796%206.228-6.228S15.432%205.772%2012%205.772zM9.684%2015.54V8.46L15.816%2012l-6.132%203.54z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Amazon Music",
    "label": {
      "cn": "Amazon Music",
      "en": "Amazon Music",
      "ja": "Amazon Music"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-amazonmusic%22%20fill%3D%22%2325d1da%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M14.8454%209.4083c-1.3907%201.0194-3.405%201.563-5.1424%201.563a9.333%209.333%200%200%201-6.2768-2.3835c-.1313-.117-.0143-.277.1415-.1846a12.693%2012.693%200%200%200%206.285%201.6574c1.5384%200%203.2348-.318%204.7917-.9764.2359-.0985.4328.1538.203.324h-.002zm.5784-.6564c-.1784-.2257-1.1753-.1087-1.6225-.0554-.1374.0164-.158-.1026-.0349-.1867.796-.5558%202.0984-.3958%202.2502-.2092.1539.1867-.041%201.4872-.7856%202.1087-.1149.0964-.2236.0451-.1723-.082.1682-.4165.5436-1.3498.3651-1.5754zm-1.5917-4.1702v-.5394c0-.082.0615-.1375.1374-.1375h2.4348c.078%200%20.1395.0554.1395.1354v.4636c0%20.078-.0656.1805-.1846.3405L15.0997%206.635c.4677-.0102.9641.0595%201.3887.2974.0964.0534.123.1334.1292.2113v.5744c0%20.082-.0882.1723-.1784.123a2.8163%202.8163%200%200%200-2.5723.0062c-.0861.0451-.1743-.0451-.1743-.1251v-.5477c0-.0882.002-.238.0902-.3713l1.4626-2.0881h-1.2718c-.078%200-.1415-.0534-.1436-.1354l.002.002zm4.808-.7466c1.0995%200%201.6944.9395%201.6944%202.1333%200%201.1528-.6564%202.0676-1.6943%202.0676-1.079%200-1.6656-.9395-1.6656-2.1087%200-1.1774.5948-2.0922%201.6656-2.0922zm.0062.7713c-.5456%200-.5805.7384-.5805%201.202%200%20.4615-.0061%201.4481.5744%201.4481.5743%200%20.601-.7958.601-1.282%200-.318-.0144-.6994-.1108-1.001-.082-.2625-.2482-.3671-.4841-.3671zm-6.008%203.3414c-.0493.041-.1395.0451-.1744.0164-.2543-.1949-.4246-.4923-.4246-.4923-.4061.4123-.6954.5374-1.2225.5374-.6215%200-1.1077-.3835-1.1077-1.1486a1.2512%201.2512%200%200%201%20.7897-1.2041c.402-.1764.9641-.2072%201.3928-.2564%200%200%20.0349-.4615-.0902-.6297a.521.521%200%200%200-.4164-.1908c-.2728%200-.5395.1477-.5928.4328-.0144.082-.0739.1518-.1395.1436L9.945%205.08a.1292.1292%200%200%201-.1108-.1537c.1641-.8657.9498-1.1282%201.6554-1.1282.361%200%20.8307.0964%201.1158.3671.359.3344.3262.7795.3262%201.2677v1.1487c0%20.3446.1436.4964.279.681.0471.0677.0574.1477-.002.197-.1519.125-.5703.4881-.5703.4881zm-.7467-1.7969v-.16c-.5353%200-1.1015.115-1.1015.7426%200%20.318.1662.5333.4513.5333.2051%200%20.3938-.1272.5128-.3344.1436-.2564.1374-.4943.1374-.7815zM2.9278%207.948c-.0472.041-.1375.045-.1723.0163-.2544-.1949-.4246-.4923-.4246-.4923-.4082.4123-.6954.5374-1.2226.5374-.6235%200-1.1076-.3835-1.1076-1.1486a1.2512%201.2512%200%200%201%20.7897-1.2041c.402-.1764.964-.2072%201.3928-.2564%200%200%20.0348-.4615-.0903-.6297a.521.521%200%200%200-.4164-.1908c-.2748%200-.5395.1477-.5928.4328-.0143.082-.0759.1518-.1395.1436L.2345%205.08a.1292.1292%200%200%201-.1087-.1537c.162-.8657.9497-1.1282%201.6553-1.1282.361%200%20.8308.0964%201.1159.3671.359.3344.324.7795.324%201.2677v1.1487c0%20.3446.1437.4964.279.681.0472.0677.0575.1477-.002.197-.1518.125-.5702.4881-.5702.4881zm-.7446-1.797v-.16c-.5354%200-1.1015.115-1.1015.7426%200%20.318.164.5333.4512.5333.2052%200%20.3939-.1272.5128-.3344.1436-.2564.1375-.4943.1375-.7815zm2.9127-.3343v2.002a.1379.1379%200%200%201-.1395.1374H4.218a.1374.1374%200%200%201-.1395-.1374v-3.766a.1379.1379%200%200%201%20.1395-.1375h.6913a.1374.1374%200%200%201%20.1374.1374v.482h.0143c.1805-.4758.519-.6994.9744-.6994.4636%200%20.7528.2236.962.6995a1.0523%201.0523%200%200%201%201.0215-.6995c.3118%200%20.6502.1272.8574.4143.236.318.1867.7795.1867%201.1857v2.3855c0%20.076-.0636.1354-.1436.1354H8.181a.1374.1374%200%200%201-.1334-.1354v-2.004c0-.16.0144-.558-.0205-.7077-.0554-.2564-.2215-.3282-.4369-.3282a.4923.4923%200%200%200-.441.3118c-.076.1908-.0698.5087-.0698.724v2.0041c0%20.076-.0635.1354-.1435.1354h-.7385a.1374.1374%200%200%201-.1333-.1354v-2.004c0-.4226.0677-1.042-.4574-1.042-.5334%200-.5128.603-.5128%201.042h.002zm16.8077%202.002a.1374.1374%200%200%201-.1374.1374h-.7405a.1374.1374%200%200%201-.1374-.1374v-3.766a.1374.1374%200%200%201%20.1374-.1375h.683c.0821%200%20.1396.0636.1396.1067v.5764h.0143c.2051-.517.4964-.7631%201.0092-.7631.3323%200%20.6564.119.8636.4451.1928.3036.1928.8123.1928%201.1774V7.837a.1395.1395%200%200%201-.1415.119h-.7426a.1395.1395%200%200%201-.1313-.119V5.552c0-.763-.2933-.7856-.4635-.7856-.197%200-.357.1538-.4246.2953a1.7025%201.7025%200%200%200-.1231.722l.002%202.0349zM.1914%2020.0582c-.1271%200-.1907-.0615-.1907-.1907v-4.4491c0-.1272.0636-.1908.1907-.1908H.616c.0616%200%20.1129.0144.1477.039.0349.0246.0595.0738.0718.1436l.0575.3035c.6133-.4184%201.2102-.6276%201.7907-.6276.5948%200%20.9969.2256%201.2081.6769.6318-.4513%201.2636-.677%201.8954-.677.441%200%20.7794.1231%201.0153.3693.236.2502.3549.603.3549%201.0584v3.3538c0%20.1271-.0656.1907-.1928.1907h-.5641c-.1272%200-.1928-.0615-.1928-.1907v-3.085c0-.318-.0616-.5539-.1805-.7057-.1231-.1538-.3139-.2297-.5744-.2297-.4677%200-.9353.1436-1.4092.4307a.997.997%200%200%201%20.0103.1416v3.448c0%20.1272-.0636.1908-.1908.1908H3.297c-.1272%200-.1908-.0615-.1908-.1907v-3.085c0-.318-.0615-.5539-.1825-.7057-.1231-.1538-.3139-.2297-.5744-.2297-.4861%200-.9517.1395-1.399.4205v3.5999c0%20.1271-.0615.1907-.1907.1907H.1914zm9.731.1436c-.4533%200-.8-.1272-1.044-.3815-.242-.2544-.3631-.6133-.3631-1.0769v-3.321c0-.1292.0615-.1927.1908-.1927h.564c.1293%200%20.1929.0635.1929.1907v3.0215c0%20.3425.0656.5948.201.7569.1333.162.3487.242.642.242.4595%200%20.923-.1518%201.3887-.4574v-3.565c0-.1272.0615-.1908.1908-.1908h.564c.1293%200%20.1929.0636.1929.1908v4.4511c0%20.1252-.0636.1887-.1928.1887h-.4103c-.0636%200-.1149-.0123-.1497-.0369-.0349-.0266-.0575-.0738-.0718-.1436l-.0657-.3323c-.5948.437-1.204.6564-1.8297.6564zm5.4399%200c-.5374%200-1.0195-.0882-1.4461-.2666a.3754.3754%200%200%201-.158-.1047c-.0287-.039-.043-.0984-.043-.1805v-.2687c0-.1148.0369-.1723.1148-.1723.0452%200%20.1231.0205.238.0575.4225.1333.8615.199%201.3128.199.3138%200%20.5517-.0616.7138-.1806.164-.121.244-.2954.244-.523a.4923.4923%200%200%200-.1476-.3734%201.606%201.606%200%200%200-.5415-.285l-.8144-.3037c-.7097-.2605-1.0625-.7056-1.0625-1.3333%200-.4143.16-.7487.484-1.001.3221-.2543.7447-.3815%201.2677-.3815a3.487%203.487%200%200%201%201.2164.2195c.076.0246.1313.0574.1641.0985.0308.041.0472.1025.0472.1846v.2584c0%20.1149-.041.1723-.123.1723a.8615.8615%200%200%201-.2216-.0472%203.5495%203.5495%200%200%200-1.0359-.1538c-.6112%200-.919.2072-.919.6195%200%20.164.0514.2953.154.3897.1025.0964.3035.201.603.3159l.7466.2872c.3774.1436.6482.318.8144.519.1661.1989.2482.4574.2482.7753%200%20.4513-.1682.8102-.5067%201.0769-.3385.2666-.7877.4-1.3497.4v.002zm3.0645-.1436c-.1272%200-.1928-.0615-.1928-.1907v-4.4491c0-.1272.0656-.1908.1928-.1908h.5641c.1272%200%20.1928.0636.1928.1908v4.4511c0%20.1251-.0656.1887-.1928.1887h-.564zm.2872-5.688c-.1846%200-.3303-.0513-.437-.1559a.558.558%200%200%201-.1579-.4143c0-.1724.0534-.3098.158-.4144a.5907.5907%200%200%201%20.4369-.158c.1846%200%20.3282.0534.4349.158.1066.1026.1579.242.1579.4144%200%20.1702-.0513.3076-.158.4143-.1046.1026-.2502.1559-.4348.1559zm4.002%205.7926c-.7529%200-1.3293-.2133-1.7272-.642-.4-.4307-.599-1.0502-.599-1.8625%200-.8061.2052-1.4318.6175-1.8728.4102-.441.9948-.6625%201.7476-.6625.3446%200%20.683.0615%201.0154.1825.0697.0247.119.0554.1477.0944s.043.1026.043.1908v.2564c0%20.1271-.041.1907-.123.1907-.0329%200-.082-.0082-.1539-.0287a2.8307%202.8307%200%200%200-.7959-.1128c-.5353%200-.923.1333-1.1589.404s-.3528.6996-.3528%201.2924v.123c0%20.5764.119%201.001.359%201.2718.24.2687.6174.404%201.1343.404.2666%200%20.5538-.043.8615-.1332.0718-.0206.119-.0288.1436-.0288.082%200%20.1251.0636.1251.1908v.2585c0%20.082-.0123.1435-.039.1805-.0246.0369-.0759.0718-.1518.1025-.3138.1354-.6769.201-1.0933.201z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Deezer",
    "label": {
      "cn": "Deezer",
      "en": "Deezer",
      "ja": "Deezer"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-deezer%22%20fill%3D%22%23aa64ff%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M.693%2010.024c.381%200%20.693-1.256.693-2.807%200-1.55-.312-2.807-.693-2.807C.312%204.41%200%205.666%200%207.217s.312%202.808.693%202.808ZM21.038%201.56c-.364%200-.684.805-.91%202.096C19.765%201.446%2019.184%200%2018.526%200c-.78%200-1.464%202.036-1.784%205-.312-2.158-.788-3.536-1.325-3.536-.745%200-1.386%202.704-1.62%206.472-.442-1.932-1.083-3.145-1.793-3.145s-1.35%201.213-1.793%203.145c-.242-3.76-.874-6.463-1.628-6.463-.537%200-1.013%201.378-1.325%203.535C6.938%202.036%206.262%200%205.474%200c-.658%200-1.247%201.447-1.602%203.665-.217-1.291-.546-2.105-.91-2.105-.675%200-1.221%202.807-1.221%206.272%200%203.466.546%206.273%201.221%206.273.277%200%20.537-.476.736-1.273.32%202.928.996%204.938%201.776%204.938.606%200%201.143-1.204%201.507-3.11.251%203.622.875%206.195%201.602%206.195.46%200%20.875-1.023%201.187-2.677C10.142%2021.6%2011%2024%2012.004%2024c1.005%200%201.863-2.4%202.235-5.822.312%201.654.727%202.677%201.186%202.677.728%200%201.352-2.573%201.603-6.195.364%201.906.9%203.11%201.507%203.11.78%200%201.455-2.01%201.775-4.938.208.797.46%201.273.737%201.273.675%200%201.22-2.807%201.22-6.273-.008-3.457-.553-6.272-1.23-6.272ZM23.307%2010.024c.381%200%20.693-1.256.693-2.807%200-1.55-.312-2.807-.693-2.807-.381%200-.693%201.256-.693%202.807s.312%202.808.693%202.808Z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "TIDAL",
    "label": {
      "cn": "TIDAL",
      "en": "TIDAL",
      "ja": "TIDAL"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-tidal%22%20fill%3D%22%23252825%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M12.012%203.992L8.008%207.996%204.004%203.992%200%207.996%204.004%2012l4.004-4.004L12.012%2012l-4.004%204.004%204.004%204.004%204.004-4.004L12.012%2012l4.004-4.004-4.004-4.004zM16.042%207.996l3.979-3.979L24%207.996l-3.979%203.979z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "SoundCloud",
    "label": {
      "cn": "SoundCloud",
      "en": "SoundCloud",
      "ja": "SoundCloud"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-soundcloud%22%20fill%3D%22%23ff6500%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M23.999%2014.165c-.052%201.796-1.612%203.169-3.4%203.169h-8.18a.68.68%200%200%201-.675-.683V7.862a.747.747%200%200%201%20.452-.724s.75-.513%202.333-.513a5.364%205.364%200%200%201%202.763.755%205.433%205.433%200%200%201%202.57%203.54c.282-.08.574-.121.868-.12.884%200%201.73.358%202.347.992s.948%201.49.922%202.373ZM10.721%208.421c.247%202.98.427%205.697%200%208.672a.264.264%200%200%201-.53%200c-.395-2.946-.22-5.718%200-8.672a.264.264%200%200%201%20.53%200ZM9.072%209.448c.285%202.659.37%204.986-.006%207.655a.277.277%200%200%201-.55%200c-.331-2.63-.256-5.02%200-7.655a.277.277%200%200%201%20.556%200Zm-1.663-.257c.27%202.726.39%205.171%200%207.904a.266.266%200%200%201-.532%200c-.38-2.69-.257-5.21%200-7.904a.266.266%200%200%201%20.532%200Zm-1.647.77a26.108%2026.108%200%200%201-.008%207.147.272.272%200%200%201-.542%200%2027.955%2027.955%200%200%201%200-7.147.275.275%200%200%201%20.55%200Zm-1.67%201.769c.421%201.865.228%203.5-.029%205.388a.257.257%200%200%201-.514%200c-.21-1.858-.398-3.549%200-5.389a.272.272%200%200%201%20.543%200Zm-1.655-.273c.388%201.897.26%203.508-.01%205.412-.026.28-.514.283-.54%200-.244-1.878-.347-3.54-.01-5.412a.283.283%200%200%201%20.56%200Zm-1.668.911c.4%201.268.257%202.292-.026%203.572a.257.257%200%200%201-.514%200c-.241-1.262-.354-2.312-.023-3.572a.283.283%200%200%201%20.563%200Z%22%2F%3E%3C%2Fsvg%3E"
  },
  {
    "id": "Bandcamp",
    "label": {
      "cn": "Bandcamp",
      "en": "Bandcamp",
      "ja": "Bandcamp"
    },
    "src": "data:image/svg+xml,%3Csvg%20aria-hidden%3D%22true%22%20focusable%3D%22false%22%20class%3D%22platform-mark%20platform-bandcamp%22%20fill%3D%22%2354a7b6%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M0%2018.75l7.437-13.5H24l-7.438%2013.5H0z%22%2F%3E%3C%2Fsvg%3E"
  }
];
const directoryLabels = {
  cn: {title:"品牌官网与社交平台", websites:"官方网站", music:"昀赫音乐", incense:"观星纪", research:"沉香研究所", social:"社交媒体", channels:"视频号二维码", platforms:"音乐平台"},
  en: {title:"Official sites & social channels", websites:"Official websites", music:"YUN H AI SOUND LAB", incense:"ASTRAL NOTES", research:"Incense Journal", social:"Social media", channels:"WeChat Channels QR code", platforms:"Music platforms"},
  ja: {title:"公式サイトとSNS", websites:"公式サイト", music:"YUN H AI SOUND LAB", incense:"ASTRAL NOTES", research:"沈香ジャーナル", social:"SNS", channels:"動画号QRコード", platforms:"音楽プラットフォーム"}
} satisfies Record<Lang, Record<string,string>>;
function PlatformDirectory({lang}: {lang: Lang}) {
  const labels = directoryLabels[lang];
  const icon = (item: PublicPlatform) => {
    const name = item.label[lang];
    const body = <><img src={item.src} alt="" loading="lazy" decoding="async"/><span>{name}</span></>;
    return item.href ? <a className="platform-chip is-linked" key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.id === "WeChat Channels" ? labels.channels : name}>{body}</a> : <span className="platform-chip" key={item.id}>{body}</span>;
  };
  return <section id="social-platforms" className="public-directory" aria-label={labels.title}>
    <p className="directory-kicker">DIGITAL NETWORK / OFFICIAL CHANNELS</p>
    <h3>{labels.title}</h3>
    <div className="directory-websites" aria-label={labels.websites}>
      <a href="https://stargaze.asia/" target="_blank" rel="noopener noreferrer"><img className="directory-brand-logo" src="https://stargaze.asia/assets/apple-touch-icon.png" alt="" loading="lazy" decoding="async"/><span><strong>ATLAS CHRONICLE</strong><small>stargaze.asia</small></span><ArrowUpRight size={15}/></a><a href="https://music.stargaze.asia/" target="_blank" rel="noopener noreferrer"><img className="directory-brand-logo" src="https://music.stargaze.asia/yunh-logo.webp" alt="" loading="lazy" decoding="async"/><span><strong>{labels.music}</strong><small>music.stargaze.asia</small></span><ArrowUpRight size={15}/></a>
      <a href="https://astralnotes.art/" target="_blank" rel="noopener noreferrer"><img className="directory-brand-logo" src="https://astralnotes.art/favicon.svg" alt="" loading="lazy" decoding="async"/><span><strong>{labels.incense}</strong><small>astralnotes.art</small></span><ArrowUpRight size={15}/></a>
      
    </div>
    <p className="directory-subtitle"><a href="https://astralnotes.art/research/" target="_blank" rel="noopener noreferrer">{labels.research} · astralnotes.art/research</a></p><p className="directory-subtitle">{labels.social}</p>
    <div className="platform-grid-list">{socialPlatforms.map(icon)}</div>
    <p className="directory-subtitle">{labels.platforms}</p><p className="artist-credentials" style={{fontSize:"13px",lineHeight:1.65,opacity:.85,margin:"8px 0 14px",overflowWrap:"anywhere"}}><a href="https://music.stargaze.asia/#artists" target="_blank" rel="noopener noreferrer" style={{color:"inherit"}}>YUN H AI SOUND LAB <ArrowUpRight size={13} aria-hidden="true"/></a>{" · "}{lang === "cn" ? "让世界听见中国。" : lang === "ja" ? "中国の音を世界へ。" : "Let the world hear China."}<br/>{lang === "cn" ? "4组艺人 · 昀赫 YUNHE / 星吟 LYRA / 绛衣 JIANGYI / 星图终端 ATLAS//07" : lang === "ja" ? "4組のアーティスト · YUNHE / LYRA / JIANGYI / ATLAS//07" : "4 acts · YUNHE / LYRA / JIANGYI / ATLAS//07"}</p>
    <p className="artist-credentials" style={{fontSize:"13px",lineHeight:1.65,opacity:.85,margin:"8px 0 14px",overflowWrap:"anywhere"}}>{lang === "cn" ? "腾讯音乐签约音乐人 · 网易云音乐签约音乐人 · 汽水音乐签约音乐人 · QQ音乐签约音乐人" : lang === "ja" ? "契約アーティスト：Tencent Music・NetEase Cloud Music・Qishui Music・QQ Music" : "Signed artist · Tencent Music · NetEase Cloud Music · Qishui Music · QQ Music"}</p>
    <div style={{margin:"0 0 12px"}}><a href="https://y.qq.com/n/ryqq_v2/singer/002MkCRk48Lt3i" target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:"4px",fontSize:"12px",lineHeight:1.5,color:"inherit",opacity:.9,textDecoration:"none",border:"1px solid currentColor",borderRadius:"999px",padding:"3px 8px",whiteSpace:"nowrap"}}><BadgeCheck size={14} aria-hidden="true"/>{lang === "cn" ? "认证信息" : lang === "ja" ? "認証情報" : "Verification"}</a></div>
    <div className="platform-grid-list music-platform-grid">{musicPlatforms.map(icon)}</div>
  </section>;
}

function useMobilePullRefreshGuard() {
  useEffect(() => {
    if (!isMobileMotionDevice()) return;

    let startX = 0;
    let startY = 0;

    const getScrollRoot = () => document.scrollingElement ?? document.documentElement;

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;

      const touch = event.touches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;
      if (Math.abs(deltaX) > Math.abs(deltaY)) return;

      const root = getScrollRoot();
      const scrollTop = root.scrollTop;
      const maxScroll = root.scrollHeight - window.innerHeight;
      const pullingPastTop = scrollTop <= 0 && deltaY > 0;
      const pullingPastBottom = scrollTop >= maxScroll - 1 && deltaY < 0;

      if (pullingPastTop || pullingPastBottom) {
        event.preventDefault();
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);
}

function useMotionSystem(setProgress: (progress: number) => void) {
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>(".app-shell");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stableMobileMotion = isMobileMotionDevice();
    const lightMotion = reduceMotion || stableMobileMotion;
    const canSmoothScroll = !lightMotion && window.matchMedia("(pointer: fine) and (min-width: 900px)").matches;
    let progressFrame = 0;
    let latestProgress = 0;
    let lastSyncedProgress = 0;
    let lastPercent = -1;
    let lenis: Lenis | null = null;

    const syncProgress = (value: number) => {
      latestProgress = value;
      if (progressFrame) return;

      progressFrame = window.requestAnimationFrame(() => {
        progressFrame = 0;
        const stageCount = 10;
        const stage = Math.min(stageCount - 1, Math.floor(latestProgress * stageCount));
        const stageProgress = latestProgress * stageCount - stage;
        const percent = Math.round(latestProgress * 100);
        lastSyncedProgress = latestProgress;

        if (shell) {
          shell.style.setProperty("--p", latestProgress.toFixed(4));
          shell.style.setProperty("--sp", stageProgress.toFixed(4));
          shell.style.setProperty("--turn", `${latestProgress * 720}deg`);
          shell.style.setProperty("--turn-rev", `${latestProgress * -720}deg`);
          shell.style.setProperty("--drift", `${stageProgress * 150}px`);
          shell.style.setProperty("--read-scale", Math.max(0.06, latestProgress).toFixed(4));
          shell.style.setProperty("--read-top", `${latestProgress * 108}px`);
        }

        if (percent !== lastPercent) {
          lastPercent = percent;
          setProgress(percent / 100);
        }
      });
    };

    const syncFromNativeScroll = () => {
      const root = document.scrollingElement ?? document.documentElement;
      const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
      const nativeProgress = Math.min(1, Math.max(0, root.scrollTop / maxScroll));
      syncProgress(nativeProgress);
    };

    if (lightMotion) {
      const ctx = gsap.context(() => {
        const cardSelector = ".stat-card, .asset-specimen, .proof-card, .venture-card, .timeline-item, .role-card, .skill-card, .case-index, .qr-specimen";
        gsap.set(".reveal, .portrait-card", { autoAlpha: 1, y: 0, scale: 1, rotation: 0, clearProps: "transform" });
        gsap.set(cardSelector, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          z: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          scale: 1,
          clearProps: "transform"
        });
        gsap.set(".timeline-progress", { scaleY: 1, transformOrigin: "top center" });
      });

      window.addEventListener("scroll", syncFromNativeScroll, { passive: true });
      window.addEventListener("orientationchange", syncFromNativeScroll);
      const initialSync = window.setTimeout(syncFromNativeScroll, 120);
      window.requestAnimationFrame(syncFromNativeScroll);

      return () => {
        window.clearTimeout(initialSync);
        if (progressFrame) window.cancelAnimationFrame(progressFrame);
        window.removeEventListener("scroll", syncFromNativeScroll);
        window.removeEventListener("orientationchange", syncFromNativeScroll);
        ctx.revert();
      };
    }

    if (canSmoothScroll) {
      lenis = new Lenis({
        lerp: 0.15,
        wheelMultiplier: 0.98,
        touchMultiplier: 1.12,
        smoothWheel: true,
        syncTouch: false
      });
      lenis.on("scroll", ScrollTrigger.update);
    }

    const rafLenis = (time: number) => {
      lenis?.raf(time * 1000);
    };

    if (lenis) {
      gsap.ticker.add(rafLenis);
      gsap.ticker.lagSmoothing(0);
    }

    window.addEventListener("scroll", syncFromNativeScroll, { passive: true });
    window.addEventListener("resize", syncFromNativeScroll);

    const ctx = gsap.context(() => {
      const cardSelector = ".stat-card, .asset-specimen, .proof-card, .venture-card, .timeline-item, .role-card, .skill-card, .case-index, .qr-specimen";
      const master = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".story",
          start: "top top",
          end: "bottom bottom",
          scrub: lightMotion ? false : 0.86,
          onUpdate: (self) => syncProgress(self.progress)
        }
      });

      const starPath = document.querySelector<SVGPathElement>(".starfall-path");
      const starTrail = document.querySelector<SVGPathElement>(".star-trail");
      if (starPath && starTrail && document.documentElement.dataset.legacyStarfall === "true") {
        const pathLength = starTrail.getTotalLength();
        gsap.set(starTrail, { strokeDasharray: pathLength, strokeDashoffset: pathLength });
        gsap.set(".falling-star", {
          scale: 0.58,
          transformOrigin: "50% 50%",
          motionPath: {
            path: starPath,
            align: starPath,
            alignOrigin: [0.5, 0.5],
            autoRotate: true,
            start: 0,
            end: 0
          }
        } as gsap.TweenVars);

        master
          .to(
            ".falling-star",
            {
              motionPath: {
                path: starPath,
                align: starPath,
                alignOrigin: [0.5, 0.5],
                autoRotate: true,
                start: 0,
                end: 1
              },
              scale: 0.92,
              duration: 1,
              ease: "none",
              force3D: true,
              immediateRender: false
            } as gsap.TweenVars,
            0
          )
          .to(starTrail, { strokeDashoffset: 0, duration: 1, ease: "none" }, 0)
          .to(starTrail, { strokeWidth: 2.15, opacity: 0.62, duration: 0.16, ease: "sine.inOut" }, 0.06)
          .to(starTrail, { strokeWidth: 1.1, opacity: 0.36, duration: 0.18, ease: "sine.inOut" }, 0.22)
          .to(starTrail, { strokeWidth: 2.55, opacity: 0.58, duration: 0.18, ease: "sine.inOut" }, 0.42)
          .to(starTrail, { strokeWidth: 1.15, opacity: 0.34, duration: 0.18, ease: "sine.inOut" }, 0.62)
          .to(starTrail, { strokeWidth: 2.2, opacity: 0.5, duration: 0.16, ease: "sine.inOut" }, 0.79)
          .to(starTrail, { strokeWidth: 1.05, opacity: 0.3, duration: 0.2, ease: "sine.inOut" }, 0.92);
      }

      if (false) {
        master
        .set(".star-elastic, .fluid-metaballs, .fluid-main, .fluid-unit, .fluid-rim, .star-comet-tail", { transformOrigin: "50% 50%", force3D: true }, 0)
        .addLabel("flowStart", 0.02)
        .addLabel("turnA", 0.2)
        .addLabel("turnB", 0.38)
        .addLabel("turnC", 0.58)
        .addLabel("turnD", 0.78)
        .addLabel("settle", 0.92)
        .to(".star-elastic", { scaleX: 0.98, scaleY: 1.04, rotation: -1, duration: 0.1, ease: "sine.inOut" }, 0.02)
        .to(".star-elastic", { scaleX: 1.13, scaleY: 0.88, rotation: -2.2, duration: 0.12, ease: "sine.inOut" }, 0.13)
        .to(".star-elastic", { scaleX: 1.18, scaleY: 0.84, rotation: -1.5, duration: 0.11, ease: "sine.inOut" }, 0.25)
        .to(".star-elastic", { scaleX: 0.96, scaleY: 1.07, rotation: 6.5, duration: 0.12, ease: "sine.inOut" }, 0.38)
        .to(".star-elastic", { scaleX: 1.03, scaleY: 0.98, rotation: 12, duration: 0.1, ease: "sine.inOut" }, 0.51)
        .to(".star-elastic", { scaleX: 1.08, scaleY: 0.93, rotation: -8, duration: 0.12, ease: "sine.inOut" }, 0.62)
        .to(".star-elastic", { scaleX: 0.97, scaleY: 1.06, rotation: -13, duration: 0.11, ease: "sine.inOut" }, 0.76)
        .to(".star-elastic", { scaleX: 1.01, scaleY: 1, rotation: 0, duration: 0.11, ease: "sine.inOut" }, 0.89)
        .to(".fluid-main", { scaleX: 1.02, scaleY: 0.99, duration: 0.1, ease: "sine.inOut" }, 0.02)
        .to(".fluid-main", { scaleX: 1.1, scaleY: 0.9, duration: 0.12, ease: "sine.inOut" }, 0.13)
        .to(".fluid-main", { scaleX: 1.16, scaleY: 0.86, duration: 0.11, ease: "sine.inOut" }, 0.25)
        .to(".fluid-main", { scaleX: 0.95, scaleY: 1.08, duration: 0.12, ease: "sine.inOut" }, 0.38)
        .to(".fluid-main", { scaleX: 1.02, scaleY: 0.98, duration: 0.1, ease: "sine.inOut" }, 0.51)
        .to(".fluid-main", { scaleX: 1.07, scaleY: 0.93, duration: 0.12, ease: "sine.inOut" }, 0.62)
        .to(".fluid-main", { scaleX: 0.96, scaleY: 1.05, duration: 0.11, ease: "sine.inOut" }, 0.76)
        .to(".fluid-main", { scaleX: 1, scaleY: 1, duration: 0.11, ease: "sine.inOut" }, 0.89)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.breathTall }, duration: 0.08, ease: "sine.inOut" } as gsap.TweenVars, 0.02)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.straightLead }, duration: 0.08, ease: "power1.inOut" } as gsap.TweenVars, 0.12)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.straightLong }, duration: 0.1, ease: "power1.inOut" } as gsap.TweenVars, 0.21)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.straightRecover }, duration: 0.08, ease: "sine.inOut" } as gsap.TweenVars, 0.32)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.compress }, duration: 0.07, ease: "sine.inOut" } as gsap.TweenVars, 0.41)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.bendClockwise }, duration: 0.08, ease: "power1.inOut" } as gsap.TweenVars, 0.49)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.bendClockwiseLong }, duration: 0.08, ease: "power1.inOut" } as gsap.TweenVars, 0.58)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.bendClockwiseHook }, duration: 0.08, ease: "sine.inOut" } as gsap.TweenVars, 0.67)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.compress }, duration: 0.07, ease: "sine.inOut" } as gsap.TweenVars, 0.76)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.bendCounter }, duration: 0.08, ease: "power1.inOut" } as gsap.TweenVars, 0.82)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.bendCounterLong }, duration: 0.06, ease: "power1.inOut" } as gsap.TweenVars, 0.91)
        .to(".fluid-main-shape", { attr: { d: inkDropPaths.rest }, duration: 0.03, ease: "sine.inOut" } as gsap.TweenVars, 0.97)
        .to(".ink-highlight-main", { x: -3, y: 0, scaleX: 0.92, scaleY: 1.04, rotation: 8, duration: 0.12, ease: "sine.inOut" }, 0.02)
        .to(".ink-highlight-main", { x: 13, y: -2, scaleX: 1.34, scaleY: 0.72, rotation: -10, duration: 0.18, ease: "sine.inOut" }, 0.13)
        .to(".ink-highlight-main", { x: 22, y: -1, scaleX: 1.42, scaleY: 0.64, rotation: -7, duration: 0.14, ease: "sine.inOut" }, 0.28)
        .to(".ink-highlight-main", { x: 2, y: -8, scaleX: 0.84, scaleY: 1.2, rotation: 26, duration: 0.18, ease: "sine.inOut" }, 0.44)
        .to(".ink-highlight-main", { x: -8, y: -7, scaleX: 0.88, scaleY: 1.14, rotation: -22, duration: 0.16, ease: "sine.inOut" }, 0.72)
        .to(".ink-highlight-main", { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: -4, duration: 0.08, ease: "sine.inOut" }, 0.92)
        .to(".fluid-metaballs", { x: -3, y: 10, scaleX: 1.08, scaleY: 0.94, rotation: -4, duration: 0.22, ease: "power1.inOut" }, 0.05)
        .to(".fluid-metaballs", { x: 5, y: -5, scaleX: 0.98, scaleY: 1.03, rotation: 6, duration: 0.24, ease: "power1.inOut" }, 0.31)
        .to(".fluid-metaballs", { x: -6, y: 13, scaleX: 1.12, scaleY: 0.9, rotation: -7, duration: 0.24, ease: "power1.inOut" }, 0.57)
        .to(".fluid-metaballs", { x: 0, y: 5, scaleX: 1.02, scaleY: 0.98, rotation: -2, duration: 0.24, ease: "power1.inOut" }, 0.84)
        .to(".fluid-lobe-a", { x: -20, y: 11, scale: 1.1, opacity: 0.72, duration: 0.22, ease: "power1.inOut" }, 0.08)
        .to(".fluid-lobe-a", { x: -8, y: -8, scale: 0.92, opacity: 0.62, duration: 0.24, ease: "power1.inOut" }, 0.36)
        .to(".fluid-lobe-a", { x: -17, y: 13, scale: 1.08, opacity: 0.7, duration: 0.24, ease: "power1.inOut" }, 0.64)
        .to(".fluid-lobe-b", { x: 16, y: -11, scale: 1.06, opacity: 0.7, duration: 0.22, ease: "power1.inOut" }, 0.1)
        .to(".fluid-lobe-b", { x: 6, y: 9, scale: 0.92, opacity: 0.6, duration: 0.24, ease: "power1.inOut" }, 0.39)
        .to(".fluid-lobe-b", { x: 18, y: -8, scale: 1.04, opacity: 0.68, duration: 0.24, ease: "power1.inOut" }, 0.68)
        .to(".fluid-lobe-c", { x: -4, y: -18, scale: 0.9, opacity: 0.55, duration: 0.22, ease: "power1.inOut" }, 0.14)
        .to(".fluid-lobe-c", { x: 7, y: 9, scale: 1.08, opacity: 0.65, duration: 0.24, ease: "power1.inOut" }, 0.43)
        .to(".fluid-lobe-c", { x: -6, y: -16, scale: 0.92, opacity: 0.58, duration: 0.24, ease: "power1.inOut" }, 0.72)
        .to(".fluid-lobe-d", { x: 8, y: 18, scale: 1.08, opacity: 0.64, duration: 0.22, ease: "power1.inOut" }, 0.16)
        .to(".fluid-lobe-d", { x: -8, y: -8, scale: 0.9, opacity: 0.55, duration: 0.24, ease: "power1.inOut" }, 0.45)
        .to(".fluid-lobe-d", { x: 9, y: 16, scale: 1.04, opacity: 0.62, duration: 0.24, ease: "power1.inOut" }, 0.74)
        .to(".fluid-lobe-e", { x: -42, y: 8, scale: 1.18, opacity: 0.38, duration: 0.24, ease: "power1.inOut" }, 0.2)
        .to(".fluid-lobe-e", { x: -16, y: 4, scale: 0.82, opacity: 0.24, duration: 0.24, ease: "power1.inOut" }, 0.52)
        .to(".fluid-lobe-e", { x: -34, y: 7, scale: 1, opacity: 0.3, duration: 0.16, ease: "power1.inOut" }, 0.82)
        .to(".fluid-lobe-f", { x: 38, y: -7, scale: 1.08, opacity: 0.34, duration: 0.24, ease: "power1.inOut" }, 0.26)
        .to(".fluid-lobe-f", { x: 14, y: -4, scale: 0.8, opacity: 0.22, duration: 0.24, ease: "power1.inOut" }, 0.58)
        .to(".fluid-lobe-f", { x: 29, y: -6, scale: 0.96, opacity: 0.28, duration: 0.14, ease: "power1.inOut" }, 0.86)
        .to(".fluid-strand-a", { x: -78, y: 16, scaleX: 1.82, scaleY: 0.52, rotation: -4, opacity: 0.34, transformOrigin: "100% 50%", duration: 0.22, ease: "power1.inOut" }, 0.08)
        .to(".fluid-strand-a", { x: -22, y: -6, scaleX: 0.82, scaleY: 0.92, rotation: 4, opacity: 0.16, duration: 0.24, ease: "power1.inOut" }, 0.42)
        .to(".fluid-strand-a", { x: -68, y: 18, scaleX: 1.64, scaleY: 0.56, rotation: -8, opacity: 0.28, duration: 0.26, ease: "power1.inOut" }, 0.66)
        .to(".fluid-strand-b", { x: 58, y: -14, scaleX: 1.46, scaleY: 0.58, rotation: 6, opacity: 0.26, transformOrigin: "0% 50%", duration: 0.22, ease: "power1.inOut" }, 0.18)
        .to(".fluid-strand-b", { x: 16, y: 5, scaleX: 0.82, scaleY: 0.96, rotation: -5, opacity: 0.14, duration: 0.24, ease: "power1.inOut" }, 0.52)
        .to(".fluid-strand-b", { x: 50, y: -12, scaleX: 1.34, scaleY: 0.64, rotation: 8, opacity: 0.22, duration: 0.2, ease: "power1.inOut" }, 0.78)
        .to(".fluid-rim", { x: -3, y: 8, rotation: -8, scaleX: 1.12, scaleY: 0.88, opacity: 0.14, duration: 0.24, ease: "sine.inOut" }, 0.14)
        .to(".fluid-rim", { x: 4, y: -5, rotation: 8, scaleX: 0.94, scaleY: 1.02, opacity: 0.08, duration: 0.26, ease: "sine.inOut" }, 0.48)
        .to(".fluid-rim", { x: -2, y: 5, rotation: -4, scaleX: 1.04, scaleY: 0.94, opacity: 0.12, duration: 0.2, ease: "sine.inOut" }, 0.78)
        .to(".star-comet-tail", { scaleX: 2.18, scaleY: 0.5, skewX: -5, opacity: 0.22, transformOrigin: "100% 50%", duration: 0.2, ease: "power1.inOut" }, 0.06)
        .to(".star-comet-tail", { scaleX: 0.86, scaleY: 0.9, skewX: 5, opacity: 0.08, duration: 0.24, ease: "power1.inOut" }, 0.39)
        .to(".star-comet-tail", { scaleX: 1.92, scaleY: 0.54, skewX: -4, opacity: 0.18, duration: 0.24, ease: "power1.inOut" }, 0.64)
        .to(".star-comet-tail", { scaleX: 1.08, scaleY: 0.76, skewX: -1, opacity: 0.1, duration: 0.1, ease: "power1.inOut" }, 0.9);
      }

      master.to(".portrait-card", { yPercent: 5, scale: 0.985, force3D: true }, 0);

      if (lightMotion) {
        gsap.set(".reveal", { autoAlpha: 1, y: 0, clearProps: "transform" });
        gsap.set(cardSelector, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          z: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          scale: 1,
          clearProps: "transform"
        });
      } else {
        gsap.set(".reveal", { autoAlpha: 0, y: 34, force3D: true });
        gsap.set(".hero-scene .reveal", { autoAlpha: 1, y: 0, force3D: true });
        gsap.set(cardSelector, {
          autoAlpha: 0,
          x: (index) => [-180, 190, -120, 140, 0, -90, 110][index % 7],
          y: (index) => [-90, 76, 132, -120, 160, -64, 96][index % 7],
          z: (index) => [-240, -160, -320, -110, -260][index % 5],
          rotationX: (index) => [26, -18, 32, -24, 14][index % 5],
          rotationY: (index) => [-34, 28, -18, 36, -26, 16][index % 6],
          rotationZ: (index) => [-8, 6, -4, 9, -6, 4][index % 6],
          scale: 0.72,
          transformOrigin: "50% 55%",
          force3D: true
        });
      }
      gsap.set(".timeline-progress", { scaleY: 0, transformOrigin: "top center" });

      if (!lightMotion) {
        ScrollTrigger.batch(".reveal", {
          start: "top 84%",
          end: "bottom 12%",
          interval: 0.08,
          batchMax: 6,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 1.05,
              ease: "power3.out",
              stagger: { each: 0.045, from: "start" },
              overwrite: "auto"
            });
          },
          onEnterBack: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.62,
              ease: "power2.out",
              stagger: 0.025,
              overwrite: "auto"
            });
          },
          onLeaveBack: (batch) => {
            gsap.to(batch, {
              autoAlpha: 0,
              y: 30,
              duration: 0.42,
              ease: "power2.out",
              stagger: 0.018,
              overwrite: "auto"
            });
          }
        });

        ScrollTrigger.batch(cardSelector, {
          start: "top 88%",
          interval: 0.08,
          batchMax: 8,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              x: 0,
              y: 0,
              z: 0,
              rotationX: 0,
              rotationY: 0,
              rotationZ: 0,
              scale: 1,
              duration: 1.18,
              ease: "expo.out",
              stagger: { each: 0.055, from: "random" },
              overwrite: "auto"
            });
          },
          onEnterBack: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              x: 0,
              y: 0,
              z: 0,
              rotationX: 0,
              rotationY: 0,
              rotationZ: 0,
              scale: 1,
              duration: 0.72,
              ease: "power3.out",
              stagger: { each: 0.03, from: "edges" },
              overwrite: "auto"
            });
          }
        });
      }

      gsap.fromTo(
        ".portrait-card",
        { autoAlpha: 0, y: 54, scale: 0.985, rotation: -0.8 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: lightMotion ? 0.01 : 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".hero-scene",
            start: "top 62%",
            toggleActions: "play none none reverse"
          }
        }
      );

      gsap.to(".timeline-progress", {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".timeline",
          start: "top 72%",
          end: "bottom 42%",
          scrub: lightMotion ? false : 0.55
        }
      });

      if (!lightMotion) {
        gsap.to(".ip-inline-badge img", {
          y: -5,
          rotation: 2.4,
          duration: 3.8,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true
        });

      }

      gsap.utils.toArray<HTMLElement>(".scene").forEach((scene) => {
        gsap.fromTo(
          scene,
          { "--section-light": 0 } as gsap.TweenVars,
          {
            "--section-light": 1,
            duration: lightMotion ? 0.01 : 1,
            ease: "none",
            scrollTrigger: {
              trigger: scene,
              start: "top 72%",
              end: "bottom 28%",
              scrub: lightMotion ? false : 0.8
            }
          } as gsap.TweenVars
        );
      });

      syncProgress(master.scrollTrigger?.progress ?? 0);
    });

    const refresh = window.setTimeout(() => {
      ScrollTrigger.refresh();
      syncFromNativeScroll();
    }, 200);
    const initialSync = window.setTimeout(syncFromNativeScroll, 420);
    window.requestAnimationFrame(syncFromNativeScroll);

    return () => {
      window.clearTimeout(refresh);
      window.clearTimeout(initialSync);
      if (progressFrame) window.cancelAnimationFrame(progressFrame);
      window.removeEventListener("scroll", syncFromNativeScroll);
      window.removeEventListener("resize", syncFromNativeScroll);
      if (lenis) {
        gsap.ticker.remove(rafLenis);
        lenis.destroy();
      }
      ctx.revert();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [setProgress]);
}

function LivingSystem() {
  const years = Array.from({ length: 2026 - 1984 + 1 }, (_, index) => 1984 + index);
  const keyYears = new Set([1984, 2003, 2009, 2014, 2022, 2025, 2026]);
  const keyYearLayout: Partial<Record<number, { x: number; y: number; rot: number }>> = {
    1984: { x: 4, y: 64, rot: -8 },
    2003: { x: 34, y: 47, rot: -3 },
    2009: { x: 48, y: 34, rot: 3 },
    2014: { x: 61, y: 50, rot: 6 },
    2022: { x: 76, y: 38, rot: -5 },
    2025: { x: 88, y: 58, rot: 3 },
    2026: { x: 96, y: 42, rot: -2 }
  };

  return (
    <div className="living-system" aria-hidden="true">
      <svg className="cinema-orbit" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice">
        <path
          className="orbit-path orbit-path-main"
          d="M 58 512 C 196 250 374 616 532 344 C 706 46 846 188 1138 110"
        />
        <path
          className="orbit-path orbit-path-secondary"
          d="M 124 158 C 286 246 410 96 580 214 C 792 360 932 420 1110 302"
        />
        <circle className="orbit-runner" cx="58" cy="512" r="6" />
      </svg>
      <div className="year-orbit">
        {years.map((year, index) => {
          const t = index / (years.length - 1);
          const keyPosition = keyYearLayout[year];
          const tier = (index % 5) - 2;
          const x = keyPosition?.x ?? 4 + t * 92;
          const y = keyPosition?.y ?? 58 - Math.sin(t * Math.PI * 1.08) * 24 + tier * 3.8;
          const rot = keyPosition?.rot ?? -7 + Math.sin(t * Math.PI * 3.2) * 8;
          const scale = keyYears.has(year) ? 1 : 0.46 + (index % 4) * 0.1;
          const opacity = keyYears.has(year) ? 1 : 0.18 + (index % 5) * 0.045;
          return (
            <span
              className={keyYears.has(year) ? "year-specimen key-year" : "year-specimen"}
              key={year}
              style={
                {
                  "--x": `${x}%`,
                  "--y": `${y}%`,
                  "--rot": `${rot}deg`,
                  "--scale": scale,
                  "--year-opacity": opacity
                } as StyleVars
              }
            >
              <i />
              <b>{year}</b>
            </span>
          );
        })}
      </div>
      <div className="organism">
        <span className="membrane membrane-a" />
        <span className="membrane membrane-b" />
        <span className="membrane membrane-c" />
        {Array.from({ length: 12 }).map((_, index) => (
          <span className={`asset-slice slice-${index + 1}`} key={index} />
        ))}
        <span className="nucleus" />
      </div>
      <div className="ledger-ribbon ribbon-a" />
      <div className="ledger-ribbon ribbon-b" />
      <div className="living-label label-a">LIVING VALUE ORGANISM / 1984-2026</div>
      <div className="living-label label-b">ENCODED ASSET SPECIMENS / STAR EPOCH</div>
    </div>
  );
}

function useActiveStage() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const sectionIds = ["top", "signals", "assets", "cases", "capital", "trust", "research", "skills", "starepoch", "contact"];
    if (isMobileMotionDevice()) {
      let frame = 0;

      const updateStage = () => {
        frame = 0;
        const midpoint = window.innerHeight * 0.5;
        let nextStage = 0;

        sectionIds.forEach((id, index) => {
          const element = document.getElementById(id);
          if (!element) return;
          const rect = element.getBoundingClientRect();
          if (rect.top <= midpoint) {
            nextStage = index;
          }
        });

        setActiveStage((current) => (current === nextStage ? current : nextStage));
      };

      const requestUpdate = () => {
        if (frame) return;
        frame = window.requestAnimationFrame(updateStage);
      };

      window.addEventListener("scroll", requestUpdate, { passive: true });
      window.addEventListener("orientationchange", requestUpdate);
      updateStage();

      return () => {
        if (frame) window.cancelAnimationFrame(frame);
        window.removeEventListener("scroll", requestUpdate);
        window.removeEventListener("orientationchange", requestUpdate);
      };
    }

    const triggers = sectionIds
      .map((id, index) => {
        const element = document.getElementById(id);
        if (!element) return null;
        return ScrollTrigger.create({
          trigger: element,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveStage(index),
          onEnterBack: () => setActiveStage(index)
        });
      })
      .filter(Boolean) as ScrollTrigger[];

    return () => {
      triggers.forEach((trigger) => trigger.kill());
    };
  }, []);

  return activeStage;
}

function VisualStage({ activeStage }: { activeStage: number }) {
  const stages = ["GENESIS", "SIGNAL", "ASSETS", "PROOF", "CAPITAL", "TRUST", "RESEARCH", "TOOLS", "ATLAS CHRONICLE", "CONTACT"];
  const displayStage = Math.min(stages.length - 1, activeStage);
  const nodes = [
    [12, 70],
    [21, 34],
    [33, 57],
    [44, 24],
    [55, 66],
    [66, 38],
    [78, 18],
    [88, 56],
    [72, 78],
    [38, 82],
    [18, 52],
    [58, 14]
  ];

  return (
    <div
      className={`visual-stage stage-${displayStage}`}
      aria-hidden="true"
    >
      <span className="stage-label">{stages[displayStage]}</span>
      <div className="stage-map" />
      <div className="stage-orb orb-a" />
      <div className="stage-orb orb-b" />
      <div className="stage-ledger">
        {Array.from({ length: 8 }).map((_, index) => (
          <i key={index} style={{ "--i": index, "--h": `${38 + index * 6}%` } as StyleVars} />
        ))}
      </div>
      <div className="stage-network">
        {nodes.map(([x, y], index) => (
          <i key={`${x}-${y}`} style={{ "--x": `${x}%`, "--y": `${y}%`, "--i": index } as StyleVars} />
        ))}
      </div>
      <div className="stage-specimens">
        {Array.from({ length: 9 }).map((_, index) => (
          <i key={index} style={{ "--i": index } as StyleVars} />
        ))}
      </div>
      <div className="stage-circuit" />
    </div>
  );
}

function CinematicStarfall({ activeStage }: { activeStage: number }) {
  const milestones = [
    { year: 1984, label: "GENESIS", x: 9, y: 9 },
    { year: 2003, label: "ART", x: 38, y: 18 },
    { year: 2009, label: "JAPAN", x: 76, y: 28 },
    { year: 2014, label: "BRAND", x: 24, y: 46 },
    { year: 2018, label: "MARKET", x: 65, y: 56 },
    { year: 2021, label: "CITYMINE", x: 15, y: 70 },
    { year: 2022, label: "CIRCULAR", x: 82, y: 72 },
    { year: 2024, label: "AGENT", x: 42, y: 86 },
    { year: 2025, label: "ATLAS CHRONICLE", x: 60, y: 90 },
    { year: 2026, label: "NOW", x: 94, y: 72 }
  ];
  const displayStage = Math.min(milestones.length - 1, activeStage);
  const milestoneMap = new Map(milestones.map((milestone) => [milestone.year, milestone]));
  const yearTrail = Array.from({ length: 2026 - 1984 + 1 }, (_, index) => {
    const year = 1984 + index;
    const progress = index / (2026 - 1984);
    const milestone = milestoneMap.get(year);
    const driftX = 4 + progress * 92 + Math.sin(progress * Math.PI * 5.1) * 11;
    const driftY = 7 + progress * 88 + Math.cos(progress * Math.PI * 3.7) * 8;
    const x = milestone ? milestone.x : driftX;
    const y = milestone ? milestone.y : driftY;
    const scale = milestone ? 1.18 : 0.34 + ((index * 7) % 11) / 30;
    const alpha = milestone ? 0.3 : 0.028 + ((index * 5) % 9) / 230;

    return {
      year,
      label: milestone?.label,
      x: Math.max(4, Math.min(96, x)),
      y: Math.max(5, Math.min(96, y)),
      scale,
      alpha
    };
  });

  return (
    <div className={`starfall-system starfall-stage-${displayStage}`} aria-hidden="true">
      <div className="starfall-prologue">
        <div className="prologue-stars">
          {Array.from({ length: 56 }).map((_, index) => {
            const x = (index * 37) % 100;
            const y = (index * 19) % 72;
            const size = 1 + (index % 3);
            const alpha = 0.28 + (index % 7) * 0.08;
            return (
              <i
                key={index}
                style={{ "--x": `${x}%`, "--y": `${y}%`, "--s": `${size}px`, "--a": alpha } as StyleVars}
              />
            );
          })}
        </div>
      </div>

      <svg className="starfall-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <defs>
          <radialGradient id="cinematicStarCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2b2c29" stopOpacity="0.96" />
            <stop offset="26%" stopColor="#373833" stopOpacity="0.72" />
            <stop offset="58%" stopColor="#5f5b53" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2b2c29" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cinematicStarAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2e302d" stopOpacity="0.2" />
            <stop offset="42%" stopColor="#5f5b53" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#2e302d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cinematicStarBeam" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#2b2c29" stopOpacity="0" />
            <stop offset="34%" stopColor="#3b3d38" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#252622" stopOpacity="0.46" />
            <stop offset="66%" stopColor="#3b3d38" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#2b2c29" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="inkDropSkin" cx="35%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#4b4d47" stopOpacity="0.96" />
            <stop offset="18%" stopColor="#20221f" stopOpacity="0.96" />
            <stop offset="62%" stopColor="#090a09" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#010101" stopOpacity="0.88" />
          </radialGradient>
          <radialGradient id="inkDropHighlight" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <filter id="cinematicStarBloom" x="-260%" y="-260%" width="620%" height="620%">
            <feGaussianBlur stdDeviation="8" result="softGlow" />
            <feGaussianBlur stdDeviation="22" result="wideGlow" />
            <feMerge>
              <feMergeNode in="wideGlow" />
              <feMergeNode in="softGlow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="fluidGoo" x="-180%" y="-180%" width="460%" height="460%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
          <filter id="fluidGlow" x="-220%" y="-220%" width="540%" height="540%">
            <feGaussianBlur stdDeviation="10" result="soft" />
            <feGaussianBlur stdDeviation="22" result="wide" />
            <feMerge>
              <feMergeNode in="wide" />
              <feMergeNode in="soft" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          className="starfall-path"
          d="M 520 -130 C 520 70 420 156 462 230 C 528 350 690 304 640 430 C 600 560 360 542 418 665 C 476 800 724 758 650 890 C 610 952 548 972 520 1010"
        />
        <path
          className="star-trail"
          d="M 520 -130 C 520 70 420 156 462 230 C 528 350 690 304 640 430 C 600 560 360 542 418 665 C 476 800 724 758 650 890 C 610 952 548 972 520 1010"
        />
        <g className="falling-star">
          <path className="star-comet-tail" d="M -8 0 C -82 -34 -166 -20 -250 -2 C -166 18 -82 35 -8 0 Z" />
          <g className="star-elastic">
            <g className="fluid-velocity">
              <foreignObject className="ink-video-object" x="-150" y="-150" width="300" height="300">
                <video
                  className="ink-drop-motion"
                  src="./ink-drop-motion.webm?v=1"
                  poster="./ink-drop-poster.png?v=1"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                />
              </foreignObject>
              <g className="star-dust">
                <circle cx="-72" cy="20" r="3.2" />
                <circle cx="-46" cy="-30" r="2.2" />
                <circle cx="52" cy="26" r="3" />
                <circle cx="76" cy="-16" r="2" />
              </g>
            </g>
          </g>
        </g>
      </svg>

      <div className="star-year-rail">
        {yearTrail.map((milestone, index) => {
          const isKey = Boolean(milestone.label);

          return (
          <span
            className={[
              "star-year-node",
              isKey ? "is-key" : "is-faint"
            ]
              .filter(Boolean)
              .join(" ")}
            key={milestone.year}
            style={
              {
                "--x": `${milestone.x}%`,
                "--y": `${milestone.y}%`,
                "--i": index,
                "--ys": milestone.scale,
                "--yo": milestone.alpha,
                "--delay": `${index * -0.16}s`,
                "--ripple-delay": `${index * -0.22}s`
              } as StyleVars
            }
          >
            <i />
            <b>{milestone.year}</b>
            {milestone.label ? <em>{milestone.label}</em> : null}
          </span>
          );
        })}
      </div>
    </div>
  );
}

function LanguageToggle({ lang, setLang }: { lang: Lang; setLang: (lang: Lang) => void }) {
  return (
    <div className="language-toggle" role="group" aria-label="Language">
      <Globe2 size={16} />
      {languageOptions.map((option) => (
        <button
          aria-pressed={lang === option.code}
          className={lang === option.code ? "active" : ""}
          data-short={option.code === "cn" ? "中" : option.code === "ja" ? "日" : "EN"}
          key={option.code}
          onClick={() => setLang(option.code)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  children
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-heading reveal">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

function EncodedCard({
  code,
  title,
  proof,
  children,
  className = ""
}: {
  code: string;
  title: string;
  proof?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={`asset-specimen ${className}`}>
      <div className="shape-safe">
        <div className="block-meta">
          <span>{code}</span>
          <span>{proof ?? "VERIFIED"}</span>
        </div>
        <h3>{title}</h3>
        <div className="card-body">{children}</div>
      </div>
    </article>
  );
}

function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [progress, setProgress] = useState(0);
  const [mobileMotion] = useState(() => isMobileMotionDevice());
  const [starepochIntroStarted, setStarepochIntroStarted] = useState(() => mobileMotion);
  const [starepochIntroComplete, setStarepochIntroComplete] = useState(() => mobileMotion);
  const starepochVideoRef = useRef<HTMLVideoElement | null>(null);
  const activeStage = useActiveStage();
  useMobilePullRefreshGuard();
  useMotionSystem(setProgress); useEffect(() => { if (!mobileMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return; const observer = new IntersectionObserver((entries) => { entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("mobile-entered"); observer.unobserve(entry.target); } }); }, { threshold: 0.12 }); document.querySelectorAll(".hero-copy, .portrait-system, .section-heading, .public-directory").forEach((el) => observer.observe(el)); return () => observer.disconnect(); }, [mobileMotion]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || mobileMotion) {
      setStarepochIntroStarted(true);
      setStarepochIntroComplete(true);
      return;
    }

    const section = document.getElementById("starepoch");
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.36) {
          setStarepochIntroStarted(true);
          observer.disconnect();
        }
      },
      { threshold: [0.24, 0.36, 0.52] }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [mobileMotion]);

  useEffect(() => {
    if (!starepochIntroStarted || starepochIntroComplete) return;

    const video = starepochVideoRef.current;
    const fallback = window.setTimeout(() => setStarepochIntroComplete(true), 6200);

    if (video) {
      video.currentTime = 0;
      const playResult = video.play();
      playResult?.catch(() => {
        window.setTimeout(() => setStarepochIntroComplete(true), 1800);
      });
    }

    return () => window.clearTimeout(fallback);
  }, [starepochIntroStarted, starepochIntroComplete]);

  useEffect(() => {
    const wraps = Array.from(document.querySelectorAll<HTMLElement>(".starepoch-pills"));
    if (!wraps.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lightMotion = reduceMotion || mobileMotion;
    const cleanupHandlers: Array<() => void> = [];

    wraps.forEach((wrap) => {
      const pills = Array.from(wrap.querySelectorAll<HTMLElement>(".signal-pill"));
      if (!pills.length) return;

      gsap.killTweensOf(pills);
      if (lightMotion) {
        gsap.set(pills, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          clearProps: "transform"
        });
        return;
      }

      gsap.set(pills, {
        autoAlpha: 0,
        x: (index) => [-210, 180, -145, 160, -115, 135, -90, 110][index % 8],
        y: (index) => [-76, -58, 74, 62, -44, 50, 36, -32][index % 8],
        scale: 0.86,
        rotation: (index) => [-8, 6, -5, 8, -4, 5, -3, 4][index % 8],
        transformOrigin: "50% 50%",
        force3D: true
      });

      if (starepochIntroComplete) {
        gsap.to(pills, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          delay: 0.16,
          duration: 1.05,
          ease: "expo.out",
          stagger: { amount: 0.58, from: "center" },
          overwrite: "auto"
        });
      }

      if (!starepochIntroComplete) return;

      const xTo = pills.map((pill) => gsap.quickTo(pill, "x", { duration: 0.42, ease: "power3.out" }));
      const yTo = pills.map((pill) => gsap.quickTo(pill, "y", { duration: 0.42, ease: "power3.out" }));
      const scaleTo = pills.map((pill) => gsap.quickTo(pill, "scale", { duration: 0.42, ease: "power3.out" }));
      const rotationTo = pills.map((pill) => gsap.quickTo(pill, "rotation", { duration: 0.42, ease: "power3.out" }));

      const resetPills = () => {
        pills.forEach((_, index) => {
          xTo[index](0);
          yTo[index](0);
          scaleTo[index](1);
          rotationTo[index](0);
        });
      };

      const avoidPointer = (event: PointerEvent) => {
        pills.forEach((pill, index) => {
          const rect = pill.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const dx = centerX - event.clientX;
          const dy = centerY - event.clientY;
          const distance = Math.max(1, Math.hypot(dx, dy));
          const radius = 168;

          if (distance > radius) {
            xTo[index](0);
            yTo[index](0);
            scaleTo[index](1);
            rotationTo[index](0);
            return;
          }

          const force = Math.pow(1 - distance / radius, 1.65);
          const angle = Math.atan2(dy, dx);
          xTo[index](Math.cos(angle) * force * 58);
          yTo[index](Math.sin(angle) * force * 34);
          scaleTo[index](1 + force * 0.05);
          rotationTo[index](Math.sin(angle) * force * 9);
        });
      };

      wrap.addEventListener("pointermove", avoidPointer, { passive: true });
      wrap.addEventListener("pointerleave", resetPills);
      cleanupHandlers.push(() => {
        wrap.removeEventListener("pointermove", avoidPointer);
        wrap.removeEventListener("pointerleave", resetPills);
        gsap.killTweensOf(pills);
      });
    });

    return () => {
      cleanupHandlers.forEach((cleanup) => cleanup());
    };
  }, [lang, mobileMotion, starepochIntroComplete]);

  const copy = pageCopy[lang];
  const text = (value: Copy) => value[lang];

  const progressLabel = `${Math.round(progress * 100).toString().padStart(2, "0")}%`;

  return (
    <main className={`app-shell${mobileMotion ? " mobile-lite" : ""}`} lang={languageHtml[lang]}>
      {!mobileMotion && <CinematicStarfall activeStage={activeStage} />}
      <header className="topbar">
        <a className="brand-mark" href="#top" aria-label="Andy D Digital Asset Lab">
          <span className="brand-logo">
            <img src="./andy-d-symbol.png?v=clean1226" alt="" />
          </span>
          <span className="brand-code">ADB</span>
          <small>VALUE CHAIN</small>
        </a>
        <nav aria-label="Primary navigation">
          {navItems.map((item) => (
            <a href={`#${item.id}`} key={item.id}>
              {text(item.label)}
            </a>
          ))}
        </nav>
        <LanguageToggle lang={lang} setLang={setLang} />
      </header>

      <div className="scroll-index" aria-hidden="true">
        <span>PRE-READ</span>
        <div className="scroll-track">
          <i />
          <b>
            <img src="./starepoch-creature-transparent.png?v=4" alt="" />
          </b>
        </div>
        <strong>{progressLabel}</strong>
      </div>

      <div className="story" id="top">
        <section className="scene hero-scene">
          <div className="content hero-grid">
            <div className="hero-copy">
              <p className="eyebrow reveal">ADB-ID-001 / GENESIS BLOCK</p>
              <h1
                aria-label={lang === "cn" ? copy.heroTitle.replace(/\n/g, " ") : undefined}
                className={lang === "cn" ? "hero-title-cn reveal" : "reveal"}
              >
                {lang === "cn" ? (
                  <span className="hero-title-cn-layout" aria-hidden="true">
                    <span className="hero-calligraphy">价值</span>
                    <span className="hero-title-rest">
                      不只是经历，
                      <br />
                      而是可量化的资产。
                    </span>
                  </span>
                ) : (
                  copy.heroTitle
                )}
              </h1>
              <p className="hero-label reveal">{copy.heroLabel}</p>
              <p className="hero-text reveal">{copy.heroText}</p>
              <p className="manifesto-line reveal">{copy.manifesto}</p>
              <a className="hero-social-link" href="#social-platforms">{lang === "cn" ? "社交媒体与内容矩阵" : lang === "ja" ? "SNS・コンテンツ" : "Social & content channels"} <ArrowUpRight size={14}/></a><div className="hero-actions reveal">
                <a className="button primary" href="#signals">
                  {copy.primaryCta}
                  <ArrowUpRight size={18} />
                </a>
                <a className="button" href="https://music.stargaze.asia/#albums" target="_blank" rel="noreferrer">
                  {copy.secondaryCta}
                  <Link2 size={18} />
                </a>
              </div>
            </div>

            <div className="portrait-system reveal">
              <div className="protagonist-core" aria-hidden="true">
                <span className="core-ring ring-1" />
                <span className="core-ring ring-2" />
                <span className="core-ring ring-3" />
                <span className="bio-slice bio-1">ADB-ID-001</span>
                <span className="bio-slice bio-2">300B+</span>
                <span className="bio-slice bio-3">ATLAS CHRONICLE</span>
                <span className="bio-slice bio-4">30,000T+</span>
              </div>
              <div className="portrait-card portrait-sketch">
                <img src="./andy-d-minimal-sketch.png?v=1" alt="Andy D minimal portrait sketch" />
              </div>
              <div className="identity-ledger">
                <span>董昀赫 / Andy D</span>
                <strong>{copy.identityTitle}</strong>
                <small>{copy.identityHash}</small>
              </div>
            </div>
          </div>
        </section>

        <section className="scene signal-scene" id="signals">
          <div className="content">
            <SectionHeading eyebrow="SIGNALS / ASSET BLOCKS" title={copy.signalsTitle}>
              <p>{copy.signalsText}</p>
            </SectionHeading>
            <div className="stats-grid">
              {stats.map((stat) => (
                <article className={stat.accent ? "stat-card accent-stat" : "stat-card"} key={stat.code}>
                  <div className="shape-safe">
                    <span>{stat.code}</span>
                    <strong className={stat.value.length >= 8 ? "extra-long-value" : stat.value.length >= 6 ? "long-value" : undefined}>
                      <AnimatedNumber value={stat.value} />
                    </strong>
                    <p>{text(stat.label)}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="scene asset-scene" id="assets">
          <div className="content">
            <SectionHeading eyebrow="LEDGER / DIGITAL ASSET CLASSES" title={copy.assetsTitle} />
            <div className="asset-grid">
              {assetClasses.map((asset) => (
                <EncodedCard code={asset.code} proof={asset.proof} title={text(asset.title)} key={asset.code}>
                  <p>{text(asset.signal)}</p>
                </EncodedCard>
              ))}
            </div>
          </div>
        </section>

        <section className="scene cases-scene" id="cases">
          <div className="content">
            <div className="section-heading cases-heading reveal">
              <div>
                <p className="eyebrow">CASES / PROOF BLOCKS</p>
                <h2>{copy.casesTitle}</h2>
                <p>{copy.casesText}</p>
              </div>
              <aside className="case-index" aria-label={copy.caseSummaryAria}>
                <span>CASE INDEX</span>
                <strong>
                  <AnimatedNumber value="11" />
                </strong>
                <p>{copy.caseSummary}</p>
                <div>
                  <b>300B+</b>
                  <b>30,000T+</b>
                  <b>10M+</b>
                </div>
              </aside>
            </div>
            <div className="proof-grid">
              {cases.map((item, index) => (
                <article className={index < 2 ? "proof-card wide-proof" : "proof-card"} key={item.code}>
                  <div className="shape-safe">
                    <div className="block-meta">
                      <span>{item.code}</span>
                      <span className="category-mark">
                        {(() => {
                          const Icon = caseIcons[index % caseIcons.length];
                          return <Icon size={14} />;
                        })()}
                        {text(item.category)}
                      </span>
                    </div>
                    <h3>{text(item.title)}</h3>
                    <dl>
                      <dt>{copy.roleLabel}</dt>
                      <dd>{text(item.role)}</dd>
                      <dt>{copy.signalLabel}</dt>
                      <dd className="signal-line">{item.signal}</dd>
                      <dt>{copy.assetLabel}</dt>
                      <dd>{text(item.asset)}</dd>
                    </dl>
                    {item.sourceUrl ? (
                      <a className="source-link" href={item.sourceUrl} target="_blank" rel="noreferrer">
                        {copy.sourceLabel}
                        <ArrowUpRight size={14} />
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
            <div className="more-note reveal">
              <span>MORE / CASE ARCHIVE</span>
              <p>{copy.moreCases}</p>
            </div>
          </div>
        </section>

        <section className="scene capital-scene" id="capital">
          <div className="content">
            <SectionHeading eyebrow="PROJECT INVESTMENT / CHANNEL PORTFOLIO" title={copy.capitalTitle} />
            <div className="venture-grid">
              {ventures.map((venture) => (
                <article className="venture-card" key={venture.code}>
                  <span>{venture.code}</span>
                  <h3>{text(venture.title)}</h3>
                  <strong>{text(venture.role)}</strong>
                  <p>{text(venture.signal)}</p>
                </article>
              ))}
            </div>
            <div className="more-note reveal">
              <span>MORE / PROJECT PORTFOLIO</span>
              <p>{copy.morePortfolio}</p>
            </div>
          </div>
        </section>

        <section className="scene trust-scene" id="trust">
          <div className="content trust-layout">
            <SectionHeading eyebrow="TRUST / CAREER AND SOCIAL IDENTITY" title={copy.trustTitle} />
            <div className="timeline">
              <span className="timeline-progress" aria-hidden="true" />
              {timeline.map((item) => (
                <article className="timeline-item" key={`${item.period}-${item.title.en}`}>
                  <span>{item.period}</span>
                  <div>
                    <h3>{text(item.title)}</h3>
                    <strong>{text(item.role)}</strong>
                    <p>{text(item.signal)}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="role-grid">
              {roleGroups.map((group) => (
                <article className="role-card reveal" key={group.code}>
                  <div className="block-meta">
                    <span>{group.code}</span>
                    <span>VERIFIED</span>
                  </div>
                  <h3>{text(group.title)}</h3>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item.cn}>
                        <BadgeCheck size={15} />
                        <span>{text(item)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="scene research-scene" id="research">
          <div className="content">
            <SectionHeading eyebrow="PUBLIC VALUE / RESEARCH AND POLICY" title={copy.researchTitle} />
            <div className="research-grid">
              {researchItems.map((item) => (
                <EncodedCard className="research-card" code={item.code} title={text(item.title)} key={item.code}>
                  <p>{text(item.signal)}</p>
                </EncodedCard>
              ))}
            </div>
          </div>
        </section>

        <section className="scene skills-scene" id="skills">
          <div className="content">
            <SectionHeading eyebrow="TOOLS / EXECUTION SYSTEM" title={copy.skillsTitle} />
            <div className="skill-grid">
              {skillGroups.map((group) => (
                <article className="skill-card reveal" key={group.code}>
                  <span>{group.code}</span>
                  <h3>{text(group.title)}</h3>
                  <div>
                    {group.items.map((item) => (
                      <b key={item}>{item}</b>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className={`scene starepoch-scene ${starepochIntroStarted ? "is-intro-started" : ""} ${
            starepochIntroComplete ? "is-intro-complete" : ""
          }`}
          id="starepoch"
        >
          {!starepochIntroComplete ? (
            <div className="starepoch-intro" aria-hidden={starepochIntroComplete}>
              <video
                ref={starepochVideoRef}
                className="starepoch-intro-video"
                src="./top-banner-motion.mp4"
                poster="./top-banner-frame.jpg"
                muted
                playsInline
                preload="metadata"
                onEnded={() => setStarepochIntroComplete(true)}
              />
            </div>
          ) : null}
          <div className="content starepoch-layout">
            <div className="starepoch-copy">
              <div className="section-heading reveal">
                <p className="eyebrow">ATLAS CHRONICLE / IDENTITY LAYER</p>
                <h2 className="starepoch-title">
                  <span className="starepoch-title-main">
                    <span>{copy.starName}</span>
                    <span className="ip-inline-badge" aria-label={copy.starAria}>
                      <img src="./starepoch-creature-transparent.png?v=4" alt="" />
                      <i>ADB-IP</i>
                    </span>
                  </span>
                  <span>{copy.starLineA}</span>
                  <span>{copy.starLineB}</span>
                </h2>
                <p>{copy.starText}</p>
              </div>
              <div className="starepoch-pills">
                {copy.starPills.map((item) => (
                  <span className="signal-pill" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="scene closing-scene" id="contact">
          <div className="content closing-panel reveal">
            <p className="eyebrow">COLLABORATION / COMMERCIAL VALUE</p>
            <h2>{copy.closeTitle}</h2>
            <p>{copy.closeText}</p>
            <div className="collab-grid">
              {collaboration.map((item) => (
                <span key={item.cn}>{text(item)}</span>
              ))}
            </div>
            <div className="contact-matrix">
              <style>{`
                .contact-matrix .qr-specimen { --qr-size: 136px; grid-template-columns: var(--qr-size) minmax(0, 1fr); }
                .contact-matrix .contact-qr-frame { display:grid; place-items:center; width:var(--qr-size); height:var(--qr-size); padding:0; background:#fff; border-radius:8px; box-shadow:0 14px 44px rgba(34,38,34,.08); overflow:hidden; }
                .contact-matrix .contact-qr-frame img { display:block; width:var(--qr-art-width); height:auto; max-width:none; margin:0; object-fit:contain; border-radius:0; box-shadow:none; }
                .contact-matrix .contact-qr-frame--wechat { --qr-art-width:79.3%; }
                .contact-matrix .contact-qr-frame--vein { --qr-art-width:96.6%; }
                .directory-websites .directory-brand-logo { width:32px; height:32px; flex:0 0 32px; object-fit:contain; border-radius:6px; display:block; }
                .directory-websites strong { min-width:0; overflow-wrap:anywhere; line-height:1.25; }
                .music-platform-grid { grid-template-columns:repeat(7,minmax(0,1fr)); }
                @media(min-width:761px) and (max-width:980px) { .directory-websites a { gap:8px; padding:12px; } .directory-websites strong { font-size:13px; } }
                @media(max-width:760px) { .music-platform-grid { grid-template-columns:repeat(4,minmax(0,1fr)); } .music-platform-grid > :nth-last-child(2) { grid-column:2; } .music-platform-grid > :last-child { grid-column:3; } }
                @media(max-width:360px) { .music-platform-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .music-platform-grid > :nth-last-child(2), .music-platform-grid > :last-child { grid-column:auto; } }
                @media(max-width:760px){ .contact-matrix .qr-specimen { --qr-size:124px; gap:14px; } }
                @media(max-width:360px){ .contact-matrix .qr-specimen { grid-template-columns:minmax(0,1fr); } }
              `}</style>
              <div className="contact-ledger">
                <article className="qr-specimen">
                  <div className="contact-qr-frame contact-qr-frame--wechat"><img src="./wechat-qr.jpg" alt={copy.wechatAlt} /></div>
                  <div>
                    <span>ADB-CONTACT-001</span>
                    <strong>{copy.wechatTitle}</strong>
                    <p>{copy.wechatText}</p>
                  </div>
                </article>
                <article className="qr-specimen">
                  <div className="contact-qr-frame contact-qr-frame--vein"><img src="./vein-notes-qr.png" alt={copy.starepochAlt} /></div>
                  <div>
                    <span>ADB-VEIN-NOTES-QR</span>
                    <strong>{copy.starepochTitle}</strong>
                    <p>{copy.starepochText}</p>
                  </div>
                </article>
              </div>
              <div className="closing-actions">
                <a className="closing-link" href="https://music.stargaze.asia/#albums" target="_blank" rel="noreferrer">
                  {copy.albumCta}
                  <ArrowUpRight size={18} />
                </a>
                <a
                  className="closing-link"
                  href="https://www.notion.so/dzc/RRRS-33d1a77903ec44e681d4a8e415e6fa0c?source=copy_link"
                  target="_blank"
                  rel="noreferrer"
                >
                  {copy.notionCta}
                  <Link2 size={18} />
                </a>
                <a
                  className="closing-link"
                  href="https://github.com/dongyongxue-collab/vault-capture"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub / vault-capture
                  <Github size={18} />
                </a>
                <a className="closing-link" href="mailto:58007275@qq.com">
                  58007275@qq.com
                  <Mail size={18} />
                </a>
              </div>
            </div>
            <PlatformDirectory lang={lang} />
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;


