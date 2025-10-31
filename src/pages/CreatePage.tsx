import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import Button from '../components/common/Button';
import ClipsForm from './create/ClipsForm';
import ReframeForm from './create/ReframeForm';
import DubbingForm from './create/DubbingForm';
import PreferencesForm from './create/PreferencesForm';
import { useUserPreferences } from '../hooks';

interface LayoutOutletContext {
  openApiModal: () => void;
}

type CreateTab = 'clips' | 'reframe' | 'dubbing' | 'settings';

const resolveTab = (value: string | null): CreateTab => {
  if (value === 'reframe' || value === 'dubbing' || value === 'settings') {
    return value;
  }
  return 'clips';
};

const CreatePage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const navigate = useNavigate();
  const location = useLocation();
  const initialTab = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return resolveTab(params.get('tab'));
  }, [location.search]);
  const [activeTab, setActiveTab] = useState<CreateTab>(initialTab);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const nextTab = resolveTab(params.get('tab'));
    setActiveTab(nextTab);
  }, [location.search]);

  const handleTabChange = (tab: CreateTab) => {
    setActiveTab(tab);
    const params = new URLSearchParams(location.search);
    params.set('tab', tab);
    navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
  };
  const { preferences } = useUserPreferences();
  const preferencesKey = preferences.updatedAt;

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
              onClick={() => handleTabChange('clips')}
            >
              Clips
            </Button>
            <Button
              variant={activeTab === 'reframe' ? 'primary' : 'ghost'}
              onClick={() => handleTabChange('reframe')}
            >
              Reframe
            </Button>
            <Button
              variant={activeTab === 'dubbing' ? 'primary' : 'ghost'}
              onClick={() => handleTabChange('dubbing')}
            >
              Dubbing
            </Button>
            <Button
              variant={activeTab === 'settings' ? 'primary' : 'ghost'}
              onClick={() => handleTabChange('settings')}
            >
              Settings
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
                <ClipsForm key={`clips-${preferencesKey}`} preferences={preferences} />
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
                <ReframeForm key={`reframe-${preferencesKey}`} preferences={preferences} />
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
                <DubbingForm key={`dubbing-${preferencesKey}`} preferences={preferences} />
              </div>
            )}
            {activeTab === 'settings' && (
              <div className="space-y-4">
                <header>
                  <h3 className="text-lg font-semibold text-slate-100">Creation defaults</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Choose the defaults we pre-fill when you start new clip, reframe, or dubbing projects.
                  </p>
                </header>
                <PreferencesForm />
              </div>
            )}
          </div>
        </div>
      </RequireApiKey>
    </div>
  );
};

export default CreatePage;
