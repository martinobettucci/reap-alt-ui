import React from 'react';
import { useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import Button from '../components/common/Button';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const CreatePage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();

  const creationOptions = [
    {
      title: 'Create clips',
      description:
        'Generate viral-ready clips from a long-form upload. Configure captions, reframing, and more.'
    },
    {
      title: 'Create reframe project',
      description:
        'Transform landscape content into portrait or square formats with smart cropping and tracking.'
    },
    {
      title: 'Create dubbing project',
      description:
        'Localize your content with AI dubbing in multiple languages for global audiences.'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-100">Create</h2>
        <p className="mt-1 text-sm text-slate-400">
          Launch new automation projects using your uploaded assets or external sources.
        </p>
      </div>
      <RequireApiKey onRequestKey={openApiModal}>
        <div className="grid gap-4 lg:grid-cols-3">
          {creationOptions.map((option) => (
            <div
              key={option.title}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <div>
                <h3 className="text-lg font-semibold text-slate-100">{option.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{option.description}</p>
              </div>
              <Button className="mt-6" variant="secondary">
                Configure
              </Button>
            </div>
          ))}
        </div>
      </RequireApiKey>
    </div>
  );
};

export default CreatePage;
