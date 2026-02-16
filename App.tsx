
import React, { useState } from 'react';
import Header from './components/Header';
import NurseForm from './components/NurseForm';
import CarePlanDisplay from './components/CarePlanDisplay';
import LoadingOverlay from './components/LoadingOverlay';
import { AppState, CarePlan } from './types';
import { generateCarePlan } from './services/gemini';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    loading: false,
    error: null,
    carePlan: null,
  });

  const handleFormSubmit = async (disease: string, treatment: string, medications: string, medicalHistory: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const plan = await generateCarePlan(disease, treatment, medications, medicalHistory);
      setState({
        loading: false,
        error: null,
        carePlan: plan,
      });
      // Scroll to result area
      setTimeout(() => {
        const resultSection = document.getElementById('care-plan-result');
        if (resultSection) {
          resultSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err) {
      setState({
        loading: false,
        error: err instanceof Error ? err.message : '予期せぬエラーが発生しました。',
        carePlan: null,
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        <section className="mb-10 text-center sm:text-left">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">
            看護アセスメント・サポーター
          </h2>
          <p className="text-gray-600">
            疾患と状況に応じた、根拠に基づく看護計画案、薬剤安全、関連図の作成をサポートします。
          </p>
        </section>

        <NurseForm onSubmit={handleFormSubmit} isLoading={state.loading} />

        {state.loading && <LoadingOverlay />}

        {state.error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg mb-8">
            <div className="flex items-center">
              <i className="fa-solid fa-circle-exclamation text-red-500 mr-3"></i>
              <p className="text-red-700 font-medium">{state.error}</p>
            </div>
            <button 
              onClick={() => setState(prev => ({ ...prev, error: null }))}
              className="mt-2 text-sm text-red-600 hover:underline"
            >
              閉じる
            </button>
          </div>
        )}

        {state.carePlan && !state.loading && (
          <div id="care-plan-result" className="mt-8">
            <CarePlanDisplay plan={state.carePlan} />
          </div>
        )}

        {!state.carePlan && !state.loading && !state.error && (
          <div className="mt-12 text-center text-gray-400">
            <div className="text-5xl mb-4">
              <i className="fa-solid fa-notes-medical"></i>
            </div>
            <p>疾患名や既往歴を入力して、アセスメントを開始してください。</p>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            © 2024 NurseAssist - 臨床判断と安全管理をAIで支援
          </p>
          <div className="flex justify-center space-x-4 mt-2">
            <span className="text-xs text-gray-400">エビデンスベース</span>
            <span className="text-xs text-gray-400">解剖生理解説</span>
            <span className="text-xs text-gray-400">関連図対応</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
