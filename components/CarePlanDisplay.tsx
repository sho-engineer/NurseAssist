
import React, { useRef, useEffect, useState } from 'react';
import { CarePlan } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface CarePlanDisplayProps {
  plan: CarePlan;
}

declare global {
  interface Window {
    mermaid: any;
  }
}

const SectionTitle: React.FC<{ icon: string; title: string; colorClass: string }> = ({ icon, title, colorClass }) => (
  <h2 className={`text-lg font-bold flex items-center space-x-2 mb-4 border-l-4 pl-3 ${colorClass}`}>
    <i className={`${icon}`}></i>
    <span>{title}</span>
  </h2>
);

const CarePlanDisplay: React.FC<CarePlanDisplayProps> = ({ plan }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const mermaidRef = useRef<HTMLDivElement>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');

  useEffect(() => {
    if (plan.relatedChartMermaid && window.mermaid) {
      window.mermaid.initialize({ 
        startOnLoad: true,
        theme: 'neutral',
        fontFamily: 'Noto Sans JP',
        securityLevel: 'loose'
      });
      window.mermaid.contentLoaded();
    }
  }, [plan]);

  const exportPDF = async () => {
    if (!contentRef.current) return;
    const element = contentRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      windowWidth: element.scrollWidth
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`NurseAssist_CarePlan_${plan.diseaseName}.pdf`);
  };

  const getPlainText = () => {
    let text = `【看護アセスメント・サポーター ケアプラン案】\n`;
    text += `対象疾患: ${plan.diseaseName}\n`;
    text += `既往歴: ${plan.medicalHistory || 'なし'}\n`;
    text += `状況: ${plan.treatmentPlan || 'なし'}\n`;
    text += `現在の内服: ${plan.currentMedications || 'なし'}\n\n`;
    
    text += `■重点観察項目\n`;
    plan.observationItems.forEach((o, i) => text += `${i+1}. ${o.item}: ${o.rationale}\n`);
    
    text += `\n■看護ポイント\n`;
    plan.nursingPoints.forEach(p => text += `・${p}\n`);
    
    text += `\n■併用注意薬剤\n`;
    plan.drugInteractions.forEach(d => text += `[${d.level === 'danger' ? '禁忌' : '注意'}] ${d.drugName}: ${d.warning}\n`);
    
    text += `\n■解剖生理解説\n`;
    plan.pathophysiology.forEach(p => text += `【${p.topic}】\n${p.description}\n`);
    
    text += `\n■コミュニケーション助言\n${plan.communicationAdvice}\n`;
    text += `\n■症状悪化の兆候\n${plan.deteriorationSigns.join(', ')}\n`;
    
    return text;
  };

  const sendEmail = () => {
    const subject = encodeURIComponent(`看護ケアプラン案: ${plan.diseaseName}`);
    const body = encodeURIComponent(getPlainText());
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getPlainText());
    setCopyStatus('copied');
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-end gap-3 mb-4">
        <button
          onClick={copyToClipboard}
          className="flex items-center space-x-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-2 rounded-lg transition-colors text-sm font-bold"
        >
          <i className={`fa-solid ${copyStatus === 'copied' ? 'fa-check' : 'fa-clipboard'}`}></i>
          <span>{copyStatus === 'copied' ? 'コピー完了' : 'テキストをコピー'}</span>
        </button>
        <button
          onClick={sendEmail}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors text-sm font-bold"
        >
          <i className="fa-solid fa-envelope"></i>
          <span>メールで送る</span>
        </button>
        <button
          onClick={exportPDF}
          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors text-sm font-bold"
        >
          <i className="fa-solid fa-file-pdf"></i>
          <span>PDFで保存</span>
        </button>
      </div>

      <div ref={contentRef} className="space-y-6 animate-fadeIn bg-transparent p-1">
        <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-100 flex flex-col md:flex-row justify-between md:items-start space-y-4 md:space-y-0">
          <div>
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">対象疾患</span>
            <h3 className="text-2xl font-bold text-indigo-900">{plan.diseaseName}</h3>
            {plan.medicalHistory && (
              <div className="mt-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">既往歴: </span>
                <span className="text-sm text-gray-700">{plan.medicalHistory}</span>
              </div>
            )}
          </div>
          <div className="md:text-right">
             <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">状況/内服状況</span>
             <p className="text-sm text-indigo-800 italic">
               治療: {plan.treatmentPlan || '未入力'}<br/>
               内服: {plan.currentMedications || '未入力'}
             </p>
          </div>
        </div>

        {/* Correlation Diagram Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <SectionTitle icon="fa-solid fa-diagram-project" title="疾患関連図（病態コンセプトマップ）" colorClass="border-cyan-500 text-cyan-800" />
          <div className="mermaid-container p-4 bg-gray-50 rounded-lg flex justify-center">
            <div className="mermaid text-center" ref={mermaidRef}>
              {plan.relatedChartMermaid}
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 text-center italic">
            ※病態、症状、治療、看護の相互関係を可視化したものです。
          </p>
        </div>

        {/* Pathophysiology & Anatomy Section */}
        <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl shadow-sm border border-indigo-100">
          <SectionTitle icon="fa-solid fa-microscope" title="メカニズムの理解（解剖生理）" colorClass="border-indigo-500 text-indigo-800" />
          <div className="space-y-5">
            {plan.pathophysiology.map((item, idx) => (
              <div key={idx} className="bg-white/60 p-4 rounded-lg border border-indigo-50">
                <h4 className="font-bold text-indigo-900 mb-2 flex items-center">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full mr-2"></span>
                  {item.topic}
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Observation Items */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <SectionTitle icon="fa-solid fa-eye" title="重点観察項目" colorClass="border-blue-500 text-blue-800" />
          <div className="space-y-4">
            {plan.observationItems.map((item, idx) => (
              <div key={idx} className="group border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                <div className="flex items-start">
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded mr-3 mt-1 shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-gray-800">{item.item}</h4>
                    <p className="text-sm text-gray-600 mt-1">{item.rationale}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Drug Interactions */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <SectionTitle icon="fa-solid fa-pills" title="併用禁忌・注意薬剤" colorClass="border-orange-500 text-orange-800" />
          <div className="space-y-3">
            {plan.drugInteractions.length > 0 ? (
              plan.drugInteractions.map((interaction, idx) => (
                <div key={idx} className={`p-4 rounded-lg border flex items-start space-x-3 ${
                  interaction.level === 'danger' ? 'bg-red-50 border-red-100 text-red-900' : 'bg-orange-50 border-orange-100 text-orange-900'
                }`}>
                  <i className={`fa-solid ${interaction.level === 'danger' ? 'fa-ban' : 'fa-circle-exclamation'} mt-1`}></i>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-bold">{interaction.drugName}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        interaction.level === 'danger' ? 'bg-red-200 text-red-800' : 'bg-orange-200 text-orange-800'
                      }`}>
                        {interaction.level === 'danger' ? '併用禁忌' : '併用注意'}
                      </span>
                    </div>
                    <p className="text-sm opacity-90">{interaction.warning}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic">特記事項なし（最新の添付文書も併せて確認してください）</p>
            )}
          </div>
        </div>

        {/* Nursing Points */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <SectionTitle icon="fa-solid fa-clipboard-check" title="本日の看護ポイント" colorClass="border-green-500 text-green-800" />
          <ul className="space-y-3">
            {plan.nursingPoints.map((point, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-gray-700">
                <i className="fa-solid fa-check text-green-500 mt-1"></i>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Communication Advice */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <SectionTitle icon="fa-solid fa-comments" title="コミュニケーションのアドバイス" colorClass="border-purple-500 text-purple-800" />
          <div className="p-4 bg-purple-50 rounded-lg text-gray-700 border-l-4 border-purple-200">
            <p className="whitespace-pre-wrap leading-relaxed">{plan.communicationAdvice}</p>
          </div>
        </div>

        {/* Deterioration Signs */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <SectionTitle icon="fa-solid fa-triangle-exclamation" title="症状悪化の兆候 (レッドフラグ)" colorClass="border-red-500 text-red-800" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {plan.deteriorationSigns.map((sign, idx) => (
              <div key={idx} className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg text-red-900 border border-red-100">
                <i className="fa-solid fa-circle-exclamation text-red-500"></i>
                <span className="text-sm font-medium">{sign}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center py-6 border-t border-gray-100 mt-8">
          <p className="text-xs text-gray-400">
            ※本アプリはAIによる補助ツールです。必ず所属施設のプロトコルや最新の医薬品添付文書、医師の指示を確認してください。
          </p>
        </div>
      </div>
    </div>
  );
};

export default CarePlanDisplay;
