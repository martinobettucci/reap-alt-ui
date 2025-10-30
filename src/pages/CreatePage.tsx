import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import Button from '../components/common/Button';
import ClipsForm from './create/ClipsForm';
import ReframeForm from './create/ReframeForm';
import DubbingForm from './create/DubbingForm';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const CreatePage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const [activeTab, setActiveTab] = useState<'clips' | 'reframe' | 'dubbing'>('clips');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-100">Create</h2>
        <p className="mt-1 text-sm text-slate-400">
          Launch new automation projects using your uploaded assets or external sources.
        </p>
      </div>
      <RequireApiKey onRequestKey={openApiModal}>
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <Button
              variant={activeTab === 'clips' ? 'primary' : 'ghost'}
              onClick={() => setActiveTab('clips')}
            >
              Clips
            </Button>
            <Button
              variant={activeTab === 'reframe' ? 'primary' : 'ghost'}
              onClick={() => setActiveTab('reframe')}
            >
              Reframe
            </Button>
            <Button
              variant={activeTab === 'dubbing' ? 'primary' : 'ghost'}
              onClick={() => setActiveTab('dubbing')}
            >
              Dubbing
            </Button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-sm">
            {activeTab === 'clips' && (
              <div className="space-y-4">
                <header>
                  <h3 className="text-lg font-semibold text-slate-100">Clip project</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Generate viral-ready clips from uploads or YouTube links. Configure captions, reframing, and more.
                  </p>
                </header>
                <ClipsForm />
              </div>
            )}
            {activeTab === 'reframe' && (
              <div className="space-y-4">
                <header>
                  <h3 className="text-lg font-semibold text-slate-100">Reframe project</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Transform landscape content into portrait or square formats with intelligent framing.
                  </p>
                </header>
                <ReframeForm />
              </div>
            )}
            {activeTab === 'dubbing' && (
              <div className="space-y-4">
                <header>
                  <h3 className="text-lg font-semibold text-slate-100">Dubbing project</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Localize your content with AI-powered dubbing in multiple languages.
                  </p>
                </header>
                <DubbingForm />
              </div>
            )}
          </div>
        </div>
      </RequireApiKey>
    </div>
  );
};

export default CreatePage;
