
import React, { useState } from 'react';

interface NurseFormProps {
  onSubmit: (disease: string, treatment: string, medications: string, medicalHistory: string) => void;
  isLoading: boolean;
}

const NurseForm: React.FC<NurseFormProps> = ({ onSubmit, isLoading }) => {
  const [disease, setDisease] = useState('');
  const [treatment, setTreatment] = useState('');
  const [medications, setMedications] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disease.trim()) return;
    onSubmit(disease, treatment, medications, medicalHistory);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="disease" className="block text-sm font-medium text-gray-700 mb-1">
              疾患名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="disease"
              value={disease}
              onChange={(e) => setDisease(e.target.value)}
              placeholder="例: 心不全、誤嚥性肺炎 など"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="medicalHistory" className="block text-sm font-medium text-gray-700 mb-1">
              既往歴
            </label>
            <input
              type="text"
              id="medicalHistory"
              value={medicalHistory}
              onChange={(e) => setMedicalHistory(e.target.value)}
              placeholder="例: 高血圧、糖尿病、胃全摘術後 など"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
              disabled={isLoading}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="treatment" className="block text-sm font-medium text-gray-700 mb-1">
              治療方針・状況
            </label>
            <textarea
              id="treatment"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              placeholder="例: 利尿剤投与中、絶食管理 など"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition min-h-[100px]"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="medications" className="block text-sm font-medium text-gray-700 mb-1">
              現在の使用薬剤
            </label>
            <textarea
              id="medications"
              value={medications}
              onChange={(e) => setMedications(e.target.value)}
              placeholder="例: ワーファリン、NSAIDs など"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition min-h-[100px]"
              disabled={isLoading}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isLoading || !disease}
          className={`w-full py-3 px-4 rounded-lg font-bold text-white transition-all flex items-center justify-center space-x-2 ${
            isLoading || !disease ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-md active:scale-[0.98]'
          }`}
        >
          {isLoading ? (
            <>
              <i className="fa-solid fa-circle-notch fa-spin"></i>
              <span>アセスメント中...</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-magnifying-glass"></i>
              <span>ケアプランを表示</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default NurseForm;
