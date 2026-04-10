/*
 * Ana Sayfa (Frontend)
 *
 * Bu ekranda kullanicidan dosyalari aliyorum ve backend'e gonderiyorum.
 * Ayrica iki farkli calisma modunu buradan secilebilecek hale getirdim:
 * - Normal mod: Her belge tek PDF
 * - Parcalara bol modu: Her PDF sayfa sayfa 1.pdf, 2.pdf... diye ZIP'e girer
 */

'use client';

import { useRef, useState } from 'react';

type OutputType = 'toPdf' | 'toXls' | 'toJpg';
type ThemeName = 'corporate' | 'forest' | 'sunset';

type ThemePalette = {
  blobA: string;
  blobB: string;
  badge: string;
  accentText: string;
  tabActive: string;
  tabSubActive: string;
  dropZone: string;
  dropOverlay: string;
  splitBox: string;
  splitHeading: string;
  splitText: string;
  splitInput: string;
  cta: string;
  progress: string;
  selectorActive: string;
};

const THEME_LABELS: Record<ThemeName, string> = {
  corporate: 'Corporate',
  forest: 'Forest',
  sunset: 'Sunset',
};

const THEME_STYLES: Record<ThemeName, ThemePalette> = {
  corporate: {
    blobA: 'bg-blue-400/20',
    blobB: 'bg-indigo-400/20',
    badge: 'border-blue-900/20 bg-blue-900/5 text-blue-950',
    accentText: 'text-blue-800',
    tabActive: 'bg-slate-800 text-white shadow-lg shadow-slate-900/20',
    tabSubActive: 'text-slate-200',
    dropZone: 'border-blue-800/35 bg-blue-50/70 hover:border-blue-800 hover:bg-blue-50',
    dropOverlay:
      'bg-[radial-gradient(circle_at_85%_20%,rgba(30,64,175,0.16),transparent_35%),radial-gradient(circle_at_20%_80%,rgba(30,41,59,0.12),transparent_30%)]',
    splitBox: 'border-blue-200 bg-blue-50/80',
    splitHeading: 'text-blue-900',
    splitText: 'text-blue-800',
    splitInput: 'accent-blue-700',
    cta: 'bg-gradient-to-r from-slate-800 to-blue-700 text-white shadow-lg shadow-slate-900/20 hover:-translate-y-0.5 hover:from-slate-900 hover:to-blue-800',
    progress: 'border-blue-700/30 bg-blue-50 text-blue-900',
    selectorActive: 'bg-slate-800 text-white',
  },
  forest: {
    blobA: 'bg-emerald-400/20',
    blobB: 'bg-lime-300/20',
    badge: 'border-emerald-900/20 bg-emerald-900/5 text-emerald-950',
    accentText: 'text-emerald-800',
    tabActive: 'bg-emerald-800 text-white shadow-lg shadow-emerald-900/20',
    tabSubActive: 'text-emerald-100',
    dropZone: 'border-emerald-800/35 bg-emerald-50/70 hover:border-emerald-800 hover:bg-emerald-50',
    dropOverlay:
      'bg-[radial-gradient(circle_at_85%_20%,rgba(6,95,70,0.16),transparent_35%),radial-gradient(circle_at_20%_80%,rgba(54,83,20,0.12),transparent_30%)]',
    splitBox: 'border-emerald-200 bg-emerald-50/80',
    splitHeading: 'text-emerald-900',
    splitText: 'text-emerald-800',
    splitInput: 'accent-emerald-700',
    cta: 'bg-gradient-to-r from-emerald-800 to-teal-700 text-white shadow-lg shadow-emerald-900/20 hover:-translate-y-0.5 hover:from-emerald-900 hover:to-teal-800',
    progress: 'border-emerald-700/30 bg-emerald-50 text-emerald-900',
    selectorActive: 'bg-emerald-800 text-white',
  },
  sunset: {
    blobA: 'bg-amber-300/25',
    blobB: 'bg-rose-300/20',
    badge: 'border-orange-900/20 bg-orange-900/5 text-orange-950',
    accentText: 'text-orange-800',
    tabActive: 'bg-orange-800 text-white shadow-lg shadow-orange-900/20',
    tabSubActive: 'text-orange-100',
    dropZone: 'border-orange-800/35 bg-orange-50/70 hover:border-orange-800 hover:bg-orange-50',
    dropOverlay:
      'bg-[radial-gradient(circle_at_85%_20%,rgba(194,65,12,0.16),transparent_35%),radial-gradient(circle_at_20%_80%,rgba(190,24,93,0.12),transparent_30%)]',
    splitBox: 'border-orange-200 bg-orange-50/80',
    splitHeading: 'text-orange-900',
    splitText: 'text-orange-800',
    splitInput: 'accent-orange-700',
    cta: 'bg-gradient-to-r from-orange-800 to-rose-700 text-white shadow-lg shadow-orange-900/20 hover:-translate-y-0.5 hover:from-orange-900 hover:to-rose-800',
    progress: 'border-orange-700/30 bg-orange-50 text-orange-900',
    selectorActive: 'bg-orange-800 text-white',
  },
};

const MODE_DESCRIPTIONS: Record<OutputType, string> = {
  toPdf: 'Ofis dosyalarini ve gorselleri standart PDF akisina cevirir.',
  toXls: 'Tablo agirlikli JSON/CSV/HTML verisini analiz edilebilir XLSX raporuna donusturur.',
  toJpg: 'Belge icerigini sunum ve raporlar icin gorsele aktarir.',
};

const MODE_SUPPORTS: Record<OutputType, string> = {
  toPdf: 'PDF, DOC, DOCX, JPG, PNG, XLS, XLSX, PPT, PPTX',
  toXls: 'JSON, CSV, HTML TABLE',
  toJpg: 'PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX',
};

const INPUT_ACCEPTS: Record<OutputType, string> = {
  toPdf: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.ppt,.pptx',
  toXls: '.json,.csv,.html,.htm',
  toJpg: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx',
};

const CTA_LABELS: Record<OutputType, string> = {
  toPdf: "PDF'e Dönüştür",
  toXls: "XLS'e Dönüştür",
  toJpg: "JPG'ye Dönüştür",
};

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState('');
  const [splitPages, setSplitPages] = useState(false);
  const [outputType, setOutputType] = useState<OutputType>('toPdf');
  const [theme, setTheme] = useState<ThemeName>('corporate');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentTheme = THEME_STYLES[theme];

  const handleConvert = async () => {
    if (files.length === 0) {
      alert('Lütfen önce dosya seçin!');
      return;
    }

    setConverting(true);
    setProgress('Dosyalar yükleniyor...');

    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    formData.append('outputType', outputType);
    formData.append('splitPages', splitPages ? 'true' : 'false');

    try {
      setProgress('Dosyalar dönüştürülüyor...');

      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let message = 'Dönüştürme başarısız oldu';
        try {
          const errorJson = await response.json();
          if (errorJson?.details) {
            message = `${errorJson.error || message}: ${errorJson.details}`;
          } else if (errorJson?.error) {
            message = errorJson.error;
          }
        } catch {
          // ignore parse error
        }
        throw new Error(message);
      }

      setProgress('Çıktı dosyaları oluşturuluyor...');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `converted-${outputType}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setProgress('Başarılı! İndirme başladı.');
      setTimeout(() => {
        setProgress('');
        setFiles([]);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 3000);
    } catch (error) {
      console.error('Hata:', error);
      alert(error instanceof Error ? error.message : 'Bir hata oluştu. Lütfen tekrar deneyin.');
      setProgress('');
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className={`studio-backdrop theme-${theme} min-h-screen px-4 py-8 sm:px-6 lg:px-10`}>
      <div className="grid-pattern pointer-events-none fixed inset-0 opacity-40" aria-hidden="true" />

      <main className="studio-card rise-in relative mx-auto w-full max-w-6xl overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10">
        <div className={`pointer-events-none absolute -left-24 -top-20 h-72 w-72 rounded-full blur-3xl ${currentTheme.blobA}`} aria-hidden="true" />
        <div className={`pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full blur-3xl ${currentTheme.blobB}`} aria-hidden="true" />

        <div className="relative mb-8 grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div>
            <p className={`mb-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] ${currentTheme.badge}`}>
              DOCUMENT STUDIO
            </p>
            <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Dosya Donusumunu
              <span className={`ml-2 ${currentTheme.accentText}`}>daha duzgun, daha profesyonel</span>
              hale getir
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              Ayni panelde format sec, dosyalari birak, ciktilari numarali ZIP olarak indir. Hizli akis,
              temiz arayuz ve raporlanabilir sonuclar.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-300/60 bg-white/80 p-4 shadow-sm backdrop-blur">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Oturum Ozeti</p>
              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-1">
                {(Object.keys(THEME_LABELS) as ThemeName[]).map((name) => (
                  <button
                    key={name}
                    onClick={() => setTheme(name)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      theme === name ? currentTheme.selectorActive : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {THEME_LABELS[name]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-100/80 p-3">
                <p className="text-xs text-slate-500">Hazir Dosya</p>
                <p className="text-2xl font-semibold text-slate-900">{files.length}</p>
              </div>
              <div className="rounded-xl bg-slate-100/80 p-3">
                <p className="text-xs text-slate-500">Aktif Mod</p>
                <p className="text-lg font-semibold text-slate-900">{outputType.toUpperCase()}</p>
              </div>
            </div>
          </div>
        </div>

        <section className="mb-6">
          <div className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-300/60 bg-white/75 p-2 sm:grid-cols-3">
            <button
              onClick={() => setOutputType('toPdf')}
              className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition duration-200 ${
                outputType === 'toPdf' ? currentTheme.tabActive : 'bg-transparent text-slate-700 hover:bg-slate-100'
              }`}
            >
              <p>toPDF</p>
              <p className={`mt-1 text-xs font-medium ${outputType === 'toPdf' ? currentTheme.tabSubActive : 'text-slate-500'}`}>
                Belge standardizasyonu
              </p>
            </button>

            <button
              onClick={() => setOutputType('toXls')}
              className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition duration-200 ${
                outputType === 'toXls' ? currentTheme.tabActive : 'bg-transparent text-slate-700 hover:bg-slate-100'
              }`}
            >
              <p>toXLS</p>
              <p className={`mt-1 text-xs font-medium ${outputType === 'toXls' ? currentTheme.tabSubActive : 'text-slate-500'}`}>
                Veri odakli raporlama
              </p>
            </button>

            <button
              onClick={() => setOutputType('toJpg')}
              className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition duration-200 ${
                outputType === 'toJpg' ? currentTheme.tabActive : 'bg-transparent text-slate-700 hover:bg-slate-100'
              }`}
            >
              <p>toJPG</p>
              <p className={`mt-1 text-xs font-medium ${outputType === 'toJpg' ? currentTheme.tabSubActive : 'text-slate-500'}`}>
                Sunum icin gorsel cikti
              </p>
            </button>
          </div>

          <div className="mt-3 grid gap-2 rounded-2xl border border-slate-300/60 bg-white/70 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <p className="text-sm text-slate-700">{MODE_DESCRIPTIONS[outputType]}</p>
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">
              Desteklenen: <span className="font-semibold text-slate-700">{MODE_SUPPORTS[outputType]}</span>
            </p>
          </div>
        </section>

        <section
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files) {
              setFiles(Array.from(e.dataTransfer.files));
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className={`group relative mb-6 cursor-pointer overflow-hidden rounded-2xl border border-dashed px-6 py-12 text-center transition ${currentTheme.dropZone}`}
        >
          <div className={`pointer-events-none absolute inset-0 opacity-70 ${currentTheme.dropOverlay}`} aria-hidden="true" />
          <div className="relative">
            <p className="mb-3 text-5xl transition group-hover:scale-105">🗂️</p>
            <p className="text-lg font-semibold text-slate-800 sm:text-xl">Dosyalari surukleyip birakin</p>
            <p className="mt-2 text-sm text-slate-600">veya tiklayip bilgisayarinizdan secin</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={INPUT_ACCEPTS[outputType]}
            onChange={(e) => {
              if (e.target.files) {
                setFiles(Array.from(e.target.files));
              }
            }}
            className="hidden"
          />
        </section>

        {outputType === 'toPdf' && (
          <section className={`mb-6 rounded-2xl border p-4 ${currentTheme.splitBox}`}>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={splitPages}
                onChange={(e) => setSplitPages(e.target.checked)}
                className={`mt-1 h-4 w-4 ${currentTheme.splitInput}`}
              />
              <div>
                <p className={`font-semibold ${currentTheme.splitHeading}`}>Parcalara Bol</p>
                <p className={`text-sm ${currentTheme.splitText}`}>
                  Acikken her dokuman sayfa sayfa ayrilir ve ZIP icinde 1.pdf, 2.pdf, 3.pdf... olarak indirilir.
                </p>
              </div>
            </label>
          </section>
        )}

        {files.length > 0 && (
          <section className="mb-6 rounded-2xl border border-slate-300/70 bg-white/75 p-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-slate-600">
              Secilen Dosyalar ({files.length})
            </h3>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="text-xl">📎</span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-800">{file.name}</p>
                      <p className="font-mono text-xs text-slate-500">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setFiles(files.filter((_, fileIndex) => fileIndex !== index))}
                    className="rounded-lg px-2 py-1 text-lg font-bold text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <button
          onClick={handleConvert}
          disabled={converting || files.length === 0}
          className={`w-full rounded-2xl py-4 text-lg font-semibold transition ${
            converting || files.length === 0 ? 'cursor-not-allowed bg-slate-300 text-slate-500' : currentTheme.cta
          }`}
        >
          {converting
            ? '🔄 Donusturuluyor...'
            : `🚀 ${outputType === 'toPdf' && splitPages ? "PDF'e Dönüştür (Sayfa Sayfa)" : CTA_LABELS[outputType]}`}
        </button>

        {progress && (
          <div className={`mt-4 rounded-xl border px-4 py-3 text-center text-sm font-medium ${currentTheme.progress}`}>
            {progress}
          </div>
        )}
      </main>
    </div>
  );
}
