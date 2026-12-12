"use client";

import { useState } from "react";
import {
  Activity, ArrowDownLeft, ArrowUpLeft, Bell, Blocks, Bot, BriefcaseBusiness,
  ChevronDown, CircleHelp, Command, Compass, Cpu, Database, FileText, Fingerprint,
  Gauge, Globe2, LayoutDashboard, Menu, Network, Search, Settings2, ShieldAlert,
  ShieldCheck, Sparkles, Wallet, X, Zap
} from "lucide-react";

const nav = [
  { section: "مساحة العمل", items: [
    { label: "نظرة عامة", icon: LayoutDashboard, active: true },
    { label: "الأسواق والأصول", icon: Activity },
    { label: "الشبكات والسيولة", icon: Network },
    { label: "مراقبة المحافظ", icon: Wallet },
  ]},
  { section: "الاستخبارات", items: [
    { label: "أمن العقود", icon: ShieldCheck },
    { label: "محرك الإشارات", icon: Zap },
    { label: "وكلاء الذكاء الاصطناعي", icon: Bot },
    { label: "التقارير البحثية", icon: FileText },
  ]},
  { section: "النظام", items: [
    { label: "مصادر البيانات", icon: Database },
    { label: "الإعدادات", icon: Settings2 },
  ]},
];

const networks = ["Ethereum", "BNB Chain", "Base", "Arbitrum", "Optimism", "Polygon", "Avalanche", "Solana", "TRON"];

function MetricCard({ title, value, note, icon: Icon }: { title: string; value: string; note: string; icon: typeof Activity }) {
  return <article className="metric-card">
    <div className="metric-top"><span>{title}</span><span className="metric-icon"><Icon size={17}/></span></div>
    <div className="metric-value">{value}</div>
    <div className="metric-note"><span className="muted-dot"/> {note}</div>
  </article>;
}

export default function Dashboard() {
  const [active, setActive] = useState("نظرة عامة");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [range, setRange] = useState("24 ساعة");

  return <main className="app-shell">
    {mobileOpen && <button className="mobile-scrim" aria-label="إغلاق القائمة" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><Command size={22}/></div>
        <div><div className="brand-name">CRYPTO<span>INTEL</span></div><div className="brand-sub">INTELLIGENCE PLATFORM</div></div>
        <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="إغلاق"><X size={18}/></button>
      </div>
      <div className="workspace-switch"><div className="workspace-avatar">CI</div><div className="workspace-copy"><b>مساحة العمل الرئيسية</b><small>خطة البحث والتحليل</small></div><ChevronDown size={15}/></div>
      <nav className="side-nav">
        {nav.map(group => <div className="nav-group" key={group.section}>
          <div className="nav-label">{group.section}</div>
          {group.items.map(item => <button key={item.label} className={`nav-item ${active === item.label ? "active" : ""}`} onClick={() => {setActive(item.label);setMobileOpen(false);}}>
            <item.icon size={17} strokeWidth={1.8}/><span>{item.label}</span>{item.active && <i className="active-indicator"/>}
          </button>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="system-card"><div className="system-card-head"><span className="pulse"/> حالة المنظومة</div><b>بانتظار ربط مصادر البيانات</b><small>ستظهر حالة الخدمات بعد إكمال إعداد الاتصال.</small></div>
        <div className="profile"><div className="profile-avatar">A</div><div><b>مدير المنصة</b><small>مسؤول النظام</small></div><ChevronDown size={15}/></div>
      </div>
    </aside>

    <section className="main-area">
      <header className="topbar">
        <div className="topbar-start">
          <button className="icon-button menu-toggle" onClick={() => setMobileOpen(true)} aria-label="فتح القائمة"><Menu size={20}/></button>
          <div className="breadcrumb"><span>المنصة</span><b>/</b><strong>{active}</strong></div>
        </div>
        <div className="topbar-actions">
          <div className="search-box"><Search size={16}/><span>ابحث عن أصل، شبكة، محفظة...</span><kbd>⌘ K</kbd></div>
          <button className="icon-button" aria-label="المساعدة"><CircleHelp size={18}/></button>
          <button className="icon-button notification" aria-label="الإشعارات"><Bell size={18}/><i/></button>
          <div className="top-avatar">A</div>
        </div>
      </header>

      <div className="content">
        <div className="page-heading">
          <div><div className="eyebrow"><span className="eyebrow-line"/> INTELLIGENCE OVERVIEW</div><h1>مركز الاستخبارات</h1><p>صورة موحّدة للسوق، المخاطر، ونشاط محركات التحليل.</p></div>
          <div className="heading-actions"><button className="outline-button"><Globe2 size={15}/> جميع الشبكات <ChevronDown size={14}/></button><button className="primary-button"><Sparkles size={16}/> إنشاء تقرير</button></div>
        </div>

        <div className="status-banner"><div className="status-symbol"><ShieldAlert size={19}/></div><div className="status-copy"><b>المنصة في وضع الإعداد</b><span>واجهة التحليل جاهزة مبدئياً. لا توجد بيانات سوق حية معروضة حتى يكتمل ربط مصادر البيانات ونشر الخدمات.</span></div><span className="status-tag">SETUP MODE</span></div>

        <div className="section-heading"><div><h2>مؤشرات السوق</h2><p>ملخص البيانات التي ستتم مراقبتها عند تفعيل الاتصال.</p></div><button className="period-select" onClick={() => setRange(range === "24 ساعة" ? "7 أيام" : "24 ساعة")}>{range}<ChevronDown size={14}/></button></div>
        <div className="metrics-grid">
          <MetricCard title="القيمة السوقية" value="—" note="بانتظار مصدر السوق" icon={BriefcaseBusiness}/>
          <MetricCard title="حجم التداول" value="—" note="آخر 24 ساعة" icon={Activity}/>
          <MetricCard title="السيولة المرصودة" value="—" note="الأحواض المكتشفة" icon={Gauge}/>
          <MetricCard title="الأصول المتابعة" value="—" note="عبر الشبكات المدعومة" icon={Blocks}/>
        </div>

        <div className="dashboard-grid">
          <section className="panel market-panel">
            <div className="panel-heading"><div><h3>اتجاه السوق</h3><p>مخطط حركة السوق بعد وصول البيانات التاريخية</p></div><span className="panel-icon"><Activity size={17}/></span></div>
            <div className="chart-placeholder">
              <div className="chart-grid-lines"><i/><i/><i/><i/></div>
              <div className="chart-center"><div className="chart-orbit"><Activity size={24}/></div><b>بانتظار أول قراءة للسوق</b><span>سيظهر الرسم عند توفر نقاط سعرية موثوقة.</span></div>
              <div className="chart-axis"><span>—</span><span>—</span><span>—</span><span>—</span><span>—</span></div>
            </div>
            <div className="chart-legend"><span><i className="legend-blue"/> القيمة السوقية</span><span><i className="legend-teal"/> حجم التداول</span><small>لا توجد بيانات معروضة</small></div>
          </section>

          <section className="panel signal-panel">
            <div className="panel-heading"><div><h3>مركز الإشارات</h3><p>الفرص المرشحة وفق الأدلة</p></div><span className="panel-icon"><Zap size={17}/></span></div>
            <div className="empty-state"><div className="empty-icon"><Fingerprint size={22}/></div><b>لا توجد إشارات منشأة</b><span>سيعمل المحرك بعد اكتمال بيانات السوق وفحوصات الأمان.</span><small>الإشارات ليست توصيات شراء أو بيع.</small></div>
          </section>
        </div>

        <div className="lower-grid">
          <section className="panel">
            <div className="panel-heading"><div><h3>الشبكات المتصلة</h3><p>الشبكات المعرفة في النظام</p></div><span className="count-chip">09 شبكات</span></div>
            <div className="network-list">{networks.map((network, i) => <div className="network-row" key={network}><span className="network-token">{network.slice(0,1)}</span><b>{network}</b><span className="network-state"><i/> مهيأة</span></div>)}</div>
            <div className="panel-foot">تعريف الشبكة لا يعني أن تدفق بياناتها الحية قد تم التحقق منه.</div>
          </section>
          <section className="panel agents-panel">
            <div className="panel-heading"><div><h3>وكلاء التحليل</h3><p>طبقات الذكاء الاصطناعي المخطط تفعيلها</p></div><span className="panel-icon"><Bot size={17}/></span></div>
            {[
              ["استخبارات السوق","جمع وتحليل بيانات الأصول",Activity],
              ["باحث المخاطر","مراجعة مؤشرات العقود والسيولة",ShieldCheck],
              ["محلل السلسلة","قراءة نشاط الشبكات والمحافظ",Network],
              ["كاتب التقارير","تلخيص النتائج مع مصادرها",FileText],
            ].map(([name,desc,Icon]) => <div className="agent-row" key={name as string}><span className="agent-icon"><Cpu size={16}/></span><div><b>{name as string}</b><small>{desc as string}</small></div><span className="planned-tag">مخطط</span></div>)}
          </section>
        </div>
        <footer className="footer"><span>CRYPTO INTELLIGENCE AI</span><span>منصة بحث وتحليل مدعومة بالأدلة · لا تنفذ تداولاً آلياً</span><span>v0.1.0 · Preview</span></footer>
      </div>
    </section>
  </main>;
}
